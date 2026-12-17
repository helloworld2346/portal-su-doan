package handlers

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"html"
	"log"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
	"sync"
	"time"

	"portal-su-doan/backend/internal/config"
	"portal-su-doan/backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type TTSHandler struct {
	DB       *gorm.DB
	Cfg      *config.Config
	cacheDir string
	ttsDir   string

	mu        sync.Mutex
	inflight  map[string]*sync.Mutex
	pythonOK  *bool
	pythonMux sync.Mutex
}

type ttsEngineInfo struct {
	Available  bool   `json:"available"`
	Engine     string `json:"engine"`
	Voice      string `json:"voice"`
	PiperBin   string `json:"-"`
	PythonBin  string `json:"-"`
	ModelPath  string `json:"-"`
}

var (
	reBlockEnd   = regexp.MustCompile(`(?i)</(p|div|h[1-6]|li|blockquote|tr)>|<br\s*/?>`)
	reScriptTags = regexp.MustCompile(`(?is)<(script|style)[^>]*>.*?</(script|style)>`)
	reHTMLTags   = regexp.MustCompile(`<[^>]+>`)
	reMultiSpace = regexp.MustCompile(`\s+`)
	reMultiDot   = regexp.MustCompile(`(\.\s*){2,}`)
)

func NewTTSHandler(db *gorm.DB, cfg *config.Config) *TTSHandler {
	cacheDir := filepath.Join(cfg.UploadDir, "tts")
	_ = os.MkdirAll(cacheDir, 0o755)

	ttsDir := strings.TrimSpace(os.Getenv("TTS_DIR"))
	if ttsDir == "" {
		// Check ./tts first, then <exeDir>/tts
		if st, err := os.Stat("./tts"); err == nil && st.IsDir() {
			ttsDir = "./tts"
		} else if exe, err := os.Executable(); err == nil {
			cand := filepath.Join(filepath.Dir(exe), "tts")
			if st, err := os.Stat(cand); err == nil && st.IsDir() {
				ttsDir = cand
			} else {
				ttsDir = "./tts"
			}
		} else {
			ttsDir = "./tts"
		}
	}

	return &TTSHandler{
		DB:       db,
		Cfg:      cfg,
		cacheDir: cacheDir,
		ttsDir:   ttsDir,
		inflight: make(map[string]*sync.Mutex),
	}
}

func (h *TTSHandler) lockForKey(key string) *sync.Mutex {
	h.mu.Lock()
	defer h.mu.Unlock()
	m, ok := h.inflight[key]
	if !ok {
		m = &sync.Mutex{}
		h.inflight[key] = m
	}
	return m
}

func (h *TTSHandler) findModelPath() string {
	if envModel := strings.TrimSpace(os.Getenv("TTS_PIPER_MODEL")); envModel != "" {
		if _, err := os.Stat(envModel); err == nil {
			return envModel
		}
	}

	searchDirs := []string{h.ttsDir}
	if exe, err := os.Executable(); err == nil {
		exeTTS := filepath.Join(filepath.Dir(exe), "tts")
		if exeTTS != h.ttsDir {
			searchDirs = append(searchDirs, exeTTS)
		}
	}

	// Prefer vi_VN*.onnx first, then any *.onnx
	for _, dir := range searchDirs {
		matches, _ := filepath.Glob(filepath.Join(dir, "vi_VN*.onnx"))
		if len(matches) > 0 {
			return matches[0]
		}
		matches, _ = filepath.Glob(filepath.Join(dir, "*.onnx"))
		if len(matches) > 0 {
			return matches[0]
		}
	}
	return ""
}

func (h *TTSHandler) findPiperBinary() string {
	if envBin := strings.TrimSpace(os.Getenv("TTS_PIPER_BIN")); envBin != "" {
		if _, err := os.Stat(envBin); err == nil {
			return envBin
		}
	}

	binNames := []string{"piper"}
	if runtime.GOOS == "windows" {
		binNames = []string{"piper.exe", "piper"}
	}

	var candidates []string
	for _, name := range binNames {
		candidates = append(candidates,
			filepath.Join(h.ttsDir, name),
			filepath.Join(h.ttsDir, "piper", name),
			filepath.Join(h.ttsDir, "venv", "bin", name),
			filepath.Join(h.ttsDir, "venv", "Scripts", name),
		)
		if exe, err := os.Executable(); err == nil {
			exeDir := filepath.Dir(exe)
			candidates = append(candidates,
				filepath.Join(exeDir, "tts", name),
				filepath.Join(exeDir, "tts", "piper", name),
			)
		}
	}

	for _, c := range candidates {
		if st, err := os.Stat(c); err == nil && !st.IsDir() {
			return c
		}
	}

	if p, err := exec.LookPath("piper"); err == nil {
		return p
	}
	return ""
}

func (h *TTSHandler) hasPythonPiper() (string, bool) {
	h.pythonMux.Lock()
	defer h.pythonMux.Unlock()

	candidates := []string{
		filepath.Join(h.ttsDir, "venv", "bin", "python3"),
		filepath.Join(h.ttsDir, "venv", "Scripts", "python.exe"),
		"python3",
		"python",
	}

	for _, py := range candidates {
		path, err := exec.LookPath(py)
		if err != nil {
			if _, statErr := os.Stat(py); statErr != nil {
				continue
			}
			path = py
		}
		if h.pythonOK != nil && !*h.pythonOK && (py == "python3" || py == "python") {
			continue
		}
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		cmd := exec.CommandContext(ctx, path, "-c", "import piper")
		err = cmd.Run()
		cancel()
		if err == nil {
			ok := true
			h.pythonOK = &ok
			return path, true
		}
	}
	ok := false
	h.pythonOK = &ok
	return "", false
}

func (h *TTSHandler) detectEngine() ttsEngineInfo {
	modelPath := h.findModelPath()
	if modelPath != "" {
		voiceLabel := strings.TrimSuffix(filepath.Base(modelPath), ".onnx")
		if piperBin := h.findPiperBinary(); piperBin != "" {
			return ttsEngineInfo{
				Available: true,
				Engine:    "piper",
				Voice:     voiceLabel,
				PiperBin:  piperBin,
				ModelPath: modelPath,
			}
		}
		if pyBin, ok := h.hasPythonPiper(); ok {
			return ttsEngineInfo{
				Available: true,
				Engine:    "python-piper",
				Voice:     voiceLabel,
				PythonBin: pyBin,
				ModelPath: modelPath,
			}
		}
	}

	if runtime.GOOS == "darwin" {
		if _, err := exec.LookPath("say"); err == nil {
			if _, err2 := exec.LookPath("afconvert"); err2 == nil {
				return ttsEngineInfo{
					Available: true,
					Engine:    "macos-say",
					Voice:     "Linh (Tiếng Việt)",
				}
			}
		}
	}

	if runtime.GOOS == "windows" {
		if _, err := exec.LookPath("powershell"); err == nil {
			return ttsEngineInfo{
				Available: true,
				Engine:    "windows-sapi",
				Voice:     "Windows SAPI",
			}
		}
	}

	return ttsEngineInfo{
		Available: false,
		Engine:    "none",
		Voice:     "",
	}
}

func prepareArticleSpeechText(article models.Article) string {
	full := strings.TrimSpace(stripHTMLForTTS(article.Content))
	if full == "" {
		return ""
	}
	full = reMultiSpace.ReplaceAllString(full, " ")
	full = reMultiDot.ReplaceAllString(full, ". ")
	return strings.TrimSpace(full)
}

func stripHTMLForTTS(raw string) string {
	if raw == "" {
		return ""
	}
	s := reScriptTags.ReplaceAllString(raw, " ")
	s = reBlockEnd.ReplaceAllString(s, ". ")
	s = reHTMLTags.ReplaceAllString(s, " ")
	s = html.UnescapeString(s)
	s = strings.ReplaceAll(s, "\u00a0", " ")
	s = reMultiSpace.ReplaceAllString(s, " ")
	return strings.TrimSpace(s)
}

func (h *TTSHandler) synthesizeToWav(ctx context.Context, info ttsEngineInfo, text string, outWav string) error {
	tmpWav := outWav + ".tmp"
	_ = os.Remove(tmpWav)
	defer os.Remove(tmpWav)

	switch info.Engine {
	case "piper":
		cmd := exec.CommandContext(ctx, info.PiperBin,
			"--model", info.ModelPath,
			"--output_file", tmpWav,
		)
		cmd.Stdin = strings.NewReader(text + "\n")
		var stderr bytes.Buffer
		cmd.Stderr = &stderr
		if err := cmd.Run(); err != nil {
			return fmt.Errorf("piper failed: %v (%s)", err, strings.TrimSpace(stderr.String()))
		}

	case "python-piper":
		cmd := exec.CommandContext(ctx, info.PythonBin,
			"-m", "piper",
			"--model", info.ModelPath,
			"--output_file", tmpWav,
		)
		cmd.Stdin = strings.NewReader(text + "\n")
		var stderr bytes.Buffer
		cmd.Stderr = &stderr
		if err := cmd.Run(); err != nil {
			return fmt.Errorf("python-piper failed: %v (%s)", err, strings.TrimSpace(stderr.String()))
		}

	case "macos-say":
		tmpAiff := outWav + ".aiff"
		_ = os.Remove(tmpAiff)
		defer os.Remove(tmpAiff)

		sayCmd := exec.CommandContext(ctx, "say", "-v", "Linh", "-o", tmpAiff)
		sayCmd.Stdin = strings.NewReader(text)
		var stderr bytes.Buffer
		sayCmd.Stderr = &stderr
		if err := sayCmd.Run(); err != nil {
			return fmt.Errorf("macos say failed: %v (%s)", err, strings.TrimSpace(stderr.String()))
		}

		convCmd := exec.CommandContext(ctx, "afconvert", "-f", "WAVE", "-d", "LEI16@22050", tmpAiff, tmpWav)
		convCmd.Stderr = &stderr
		if err := convCmd.Run(); err != nil {
			return fmt.Errorf("afconvert failed: %v (%s)", err, strings.TrimSpace(stderr.String()))
		}

	case "windows-sapi":
		txtFile := outWav + ".txt"
		if err := os.WriteFile(txtFile, []byte(text), 0o600); err != nil {
			return err
		}
		defer os.Remove(txtFile)

		psScript := `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$vi = $synth.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'vi*' } | Select-Object -First 1
if ($vi) { $synth.SelectVoice($vi.VoiceInfo.Name) }
$synth.SetOutputToWaveFile($args[1])
$content = Get-Content -Raw -Encoding UTF8 $args[0]
$synth.Speak($content)
$synth.Dispose()
`
		cmd := exec.CommandContext(ctx, "powershell", "-NoProfile", "-NonInteractive", "-Command", psScript, txtFile, tmpWav)
		var stderr bytes.Buffer
		cmd.Stderr = &stderr
		if err := cmd.Run(); err != nil {
			return fmt.Errorf("windows sapi failed: %v (%s)", err, strings.TrimSpace(stderr.String()))
		}

	default:
		return fmt.Errorf("no server TTS engine configured")
	}

	st, err := os.Stat(tmpWav)
	if err != nil || st.Size() < 1024 {
		return fmt.Errorf("synthesized audio file is empty or invalid")
	}

	return os.Rename(tmpWav, outWav)
}

// GetStatus returns whether server-side offline Vietnamese TTS is ready.
func (h *TTSHandler) GetStatus(c *gin.Context) {
	info := h.detectEngine()
	c.JSON(http.StatusOK, info)
}

// GetArticleAudio synthesizes (with disk cache) and streams WAV audio for a published article.
func (h *TTSHandler) GetArticleAudio(c *gin.Context) {
	slug := strings.TrimSpace(c.Param("slug"))
	if slug == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Thiếu đường dẫn bài viết"})
		return
	}

	var article models.Article
	if err := h.DB.Where("slug = ? AND status = ?", slug, models.StatusPublished).First(&article).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Không tìm thấy bài viết"})
		return
	}

	text := prepareArticleSpeechText(article)
	if text == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Bài viết không có nội dung để đọc"})
		return
	}

	info := h.detectEngine()
	if !info.Available {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"error": "Máy chủ chưa cài đặt bộ giọng đọc tiếng Việt (Piper TTS)",
		})
		return
	}

	sum := sha256.Sum256([]byte(info.Engine + "|" + info.Voice + "|" + text))
	hash := hex.EncodeToString(sum[:8])
	cachePath := filepath.Join(h.cacheDir, hash+".wav")

	if _, err := os.Stat(cachePath); err != nil {
		lock := h.lockForKey(hash)
		lock.Lock()
		// Double-check cache after acquiring lock
		if _, err2 := os.Stat(cachePath); err2 != nil {
			ctx, cancel := context.WithTimeout(c.Request.Context(), 120*time.Second)
			synthErr := h.synthesizeToWav(ctx, info, text, cachePath)
			cancel()
			if synthErr != nil {
				lock.Unlock()
				log.Printf("[TTS] synthesize slug=%s engine=%s err=%v", slug, info.Engine, synthErr)
				c.JSON(http.StatusInternalServerError, gin.H{
					"error": "Không thể tạo âm thanh đọc bài viết trên máy chủ",
				})
				return
			}
		}
		lock.Unlock()
	}

	c.Header("Content-Type", "audio/wav")
	c.Header("Cache-Control", "no-cache")
	c.Header("ETag", `"`+hash+`"`)
	c.Header("X-TTS-Engine", info.Engine)
	c.Header("X-TTS-Voice", info.Voice)
	http.ServeFile(c.Writer, c.Request, cachePath)
}
