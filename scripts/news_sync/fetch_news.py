#!/usr/bin/env python3
"""
Fetch news articles from qdnd.vn and baoquankhu7.vn, download all images locally,
and package them into news_bundle.zip for offline import into PortalSuDoan LAN.

Usage:
  pip install requests beautifulsoup4
  python3 fetch_news.py
"""

import json
import os
import re
import sys
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlparse

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    print("Thieu thu vien. Hay chay: pip install requests beautifulsoup4")
    sys.exit(1)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    )
}

SESSION = requests.Session()
SESSION.headers.update(HEADERS)

OUT_DIR = Path(__file__).resolve().parent / "output"
IMG_DIR = OUT_DIR / "images"
BUNDLE_PATH = Path(__file__).resolve().parent / "news_bundle.zip"


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "")).strip()


def fetch_html(url: str, timeout: int = 20, retries: int = 2) -> BeautifulSoup | None:
    for attempt in range(retries + 1):
        try:
            resp = SESSION.get(url, timeout=timeout)
            resp.raise_for_status()
            resp.encoding = resp.apparent_encoding or "utf-8"
            return BeautifulSoup(resp.text, "html.parser")
        except Exception as exc:
            if attempt < retries:
                time.sleep(1.0)
                continue
            print(f"  [WARN] Khong tai duoc {url}: {exc}")
            return None


def download_media(media_url: str, prefix: str, referer: str = "", default_ext: str = ".jpg") -> str | None:
    if not media_url or media_url.startswith("data:"):
        return None
    hdrs = {"Referer": referer} if referer else {}
    for attempt in range(3):
        try:
            resp = SESSION.get(media_url, headers=hdrs, timeout=30, stream=True)
            resp.raise_for_status()
            ct = resp.headers.get("Content-Type", "").lower()
            ext = Path(urlparse(media_url).path).suffix.lower()
            if ext not in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm"}:
                if "mp4" in ct or "video" in ct:
                    ext = ".mp4"
                elif "png" in ct:
                    ext = ".png"
                elif "webp" in ct:
                    ext = ".webp"
                elif "gif" in ct:
                    ext = ".gif"
                else:
                    ext = default_ext

            IMG_DIR.mkdir(parents=True, exist_ok=True)
            filename = f"{prefix}_{int(time.time() * 1000)}_{len(os.listdir(IMG_DIR))}{ext}"
            filepath = IMG_DIR / filename
            with open(filepath, "wb") as f:
                for chunk in resp.iter_content(chunk_size=16384):
                    f.write(chunk)
            if filepath.stat().st_size < 500:
                filepath.unlink(missing_ok=True)
                return None
            return filename
        except Exception as exc:
            if attempt < 2:
                time.sleep(1.0)
                continue
            print(f"  [WARN] Khong tai duoc media {media_url}: {exc}")
            return None


def download_image(img_url: str, prefix: str, referer: str = "") -> str | None:
    return download_media(img_url, prefix, referer=referer, default_ext=".jpg")


def parse_vn_date(raw: str) -> str:
    raw = clean_text(raw)
    # Match dd/mm/yyyy HH:MM or dd/mm/yyyy
    m = re.search(r"(\d{1,2})/(\d{1,2})/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?", raw)
    if m:
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        hh = int(m.group(4)) if m.group(4) else 8
        mm = int(m.group(5)) if m.group(5) else 0
        try:
            dt = datetime(y, mo, d, hh, mm, 0, tzinfo=timezone.utc)
            return dt.strftime("%Y-%m-%dT%H:%M:%SZ")
        except ValueError:
            pass
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def extract_published_at(soup: BeautifulSoup) -> str:
    # 1. Try OpenGraph / meta published_time
    for sel in [
        'meta[property="article:published_time"]',
        'meta[name="pubdate"]',
        'meta[name="publish-date"]',
    ]:
        m_el = soup.select_one(sel)
        if m_el and m_el.get("content"):
            val = m_el["content"].strip()
            if re.match(r"\d{4}-\d{2}-\d{2}", val):
                return val if "T" in val else f"{val}T08:00:00Z"
    # 2. Try common date elements
    for sel in [".post-date", ".date-time", ".time", ".date", "time", ".author-time", ".detail-time"]:
        el = soup.select_one(sel)
        if el:
            parsed = parse_vn_date(el.get_text())
            if parsed:
                return parsed
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def extract_qdnd_article(url: str, category_slug: str, idx: int) -> dict | None:
    soup = fetch_html(url)
    if not soup:
        return None

    title_el = soup.select_one("h1.post-title, h1.title-detail, h1")
    title = clean_text(title_el.get_text()) if title_el else ""
    if not title:
        return None

    sapo_el = soup.select_one(".post-summary, .sapo, .article-sapo, h2.sapo")
    sapo = clean_text(sapo_el.get_text()) if sapo_el else ""

    published_at = extract_published_at(soup)

    body_el = soup.select_one(".post-content, .article-content, .detail-content, #content-detail")
    if not body_el:
        return None

    # Clean unwanted scripts/styles
    for tag in body_el.select("script, style, .ads, .related-news"):
        tag.decompose()

    thumb_filename = None
    og_img = soup.select_one('meta[property="og:image"]')
    if og_img and og_img.get("content"):
        thumb_url = urljoin(url, og_img["content"])
        thumb_filename = download_image(thumb_url, f"{category_slug}_{idx}_thumb")

    for img_idx, img in enumerate(body_el.select("img")):
        src = img.get("data-src") or img.get("src") or ""
        if not src:
            img.decompose()
            continue
        full_src = urljoin(url, src)
        fname = download_image(full_src, f"{category_slug}_{idx}_{img_idx}")
        if fname:
            img["src"] = f"{{{{IMG:{fname}}}}}"
            for attr in ["data-src", "srcset", "loading"]:
                if img.has_attr(attr):
                    del img[attr]
            if not thumb_filename:
                thumb_filename = fname
        else:
            img.decompose()

    return {
        "title": title,
        "sapo": sapo,
        "content": str(body_el),
        "thumbnail_placeholder": f"{{{{IMG:{thumb_filename}}}}}" if thumb_filename else "",
        "category_slug": category_slug,
        "published_at": published_at,
        "source_url": url,
    }


def extract_qk7_article(url: str, category_slug: str, idx: int) -> dict | None:
    soup = fetch_html(url)
    if not soup:
        return None

    og_title = soup.select_one('meta[property="og:title"]')
    title_el = soup.select_one("h1.title-detail, h1.article-title, h1.title, h1")
    title = clean_text(og_title.get("content") if og_title and og_title.get("content") else (title_el.get_text() if title_el else ""))
    if not title or title.startswith("Quân Khu 7 Online -"):
        return None

    sapo_el = soup.select_one("p.description, .detail-sapo, .sapo, .article-sapo, .summary, meta[name='description']")
    sapo = ""
    if sapo_el:
        sapo = clean_text(sapo_el.get("content") if sapo_el.name == "meta" else sapo_el.get_text())

    published_at = extract_published_at(soup)

    # Site-specific exact body selectors (avoid falling back to full <article> header/related boxes)
    body_el = soup.select_one(
        ".fck_detail, .detail-content.afcbc-body, .detail-content, .article-content, .content-detail, .entry-content"
    )
    if not body_el:
        return None

    # Strip ads, related-news boxes, breadcrumbs, repeated headers/timestamps
    for tag in body_el.select(
        "script, style, .ads, .related-news, .box-tinlienquan, .detail-relate, "
        ".list-news, .box-category-item, .VCSortableInPreviewMode[type='RelatedOneNews'], "
        ".VCSortableInPreviewMode[type='Link'], .box-insert-article, .detail-breadcrumb, "
        ".detail-time, .detail-sapo, h1"
    ):
        tag.decompose()

    # Strip trailing "Tham khảo thêm" / "Xem thêm" blocks
    for el in list(body_el.find_all(["div", "p", "ul"])):
        txt = clean_text(el.get_text()).lower()
        if txt.startswith(("xem thêm", "tham khảo thêm", "tin liên quan", "đọc thêm")):
            el.decompose()

    thumb_filename = None
    og_img = soup.select_one('meta[property="og:image"]')
    if og_img and og_img.get("content"):
        thumb_url = urljoin(url, og_img["content"])
        thumb_filename = download_image(thumb_url, f"{category_slug}_{idx}_thumb", referer=url)

    # Download inline videos (<video>, <source src="...mp4">)
    for vid_idx, vid in enumerate(body_el.select("video")):
        src = vid.get("src") or ""
        if not src:
            src_el = vid.select_one("source[src]")
            src = src_el.get("src", "") if src_el else ""
        if src and ".mp4" in src.lower():
            full_vid = urljoin(url, src)
            vname = download_media(full_vid, f"{category_slug}_{idx}_vid{vid_idx}", referer=url, default_ext=".mp4")
            if vname:
                vid["src"] = f"{{{{IMG:{vname}}}}}"
                vid["controls"] = "true"
                vid["playsinline"] = "true"
                vid["style"] = "width:100%;max-height:480px;border-radius:8px;margin:12px 0;background:#000;"
                for child in list(vid.find_all("source")):
                    child.decompose()
                continue
        vid.decompose()

    # Download inline images (handle VnExpress data-src / picture > source)
    for img_idx, img in enumerate(body_el.select("img")):
        src = img.get("data-src") or img.get("data-original") or img.get("src") or ""
        if src.startswith("data:") and img.parent and img.parent.name == "picture":
            src_tag = img.parent.select_one("source[data-srcset], source[srcset]")
            if src_tag:
                raw_ss = src_tag.get("data-srcset") or src_tag.get("srcset") or ""
                src = raw_ss.split(",")[0].strip().split(" ")[0]
        if not src or src.startswith("data:"):
            img.decompose()
            continue
        full_src = urljoin(url, src)
        fname = download_image(full_src, f"{category_slug}_{idx}_{img_idx}", referer=url)
        if fname:
            img["src"] = f"{{{{IMG:{fname}}}}}"
            for attr in ["data-src", "data-original", "srcset", "loading"]:
                if img.has_attr(attr):
                    del img[attr]
            if img.parent and img.parent.name == "picture":
                for s_tag in list(img.parent.select("source")):
                    s_tag.decompose()
            if not thumb_filename:
                thumb_filename = fname
        else:
            img.decompose()

    return {
        "title": title,
        "sapo": sapo,
        "content": str(body_el),
        "thumbnail_placeholder": f"{{{{IMG:{thumb_filename}}}}}" if thumb_filename else "",
        "category_slug": category_slug,
        "published_at": published_at,
        "source_url": url,
    }


def collect_links(list_url: str, domain_filter: str, keyword_filter: str | None = None, limit: int = 10) -> list[str]:
    soup = fetch_html(list_url)
    if not soup:
        return []
    links = []
    seen = set()
    for a in soup.select("a[href]"):
        href = urljoin(list_url, a["href"])
        if domain_filter not in href:
            continue
        if not re.search(r"-\d{5,}|/\d{4}/|\.html", href):
            continue
        if href in seen:
            continue
        text = clean_text(a.get_text())
        if len(text) < 20:
            continue
        if keyword_filter and keyword_filter.lower() not in text.lower():
            continue
        seen.add(href)
        links.append(href)
        if len(links) >= limit:
            break
    return links


def main():
    if OUT_DIR.exists():
        for p in OUT_DIR.rglob("*"):
            if p.is_file():
                p.unlink()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    IMG_DIR.mkdir(parents=True, exist_ok=True)

    # Plan: (category_slug, target_count, [(source_type, url, keyword_filter), ...])
    plan = [
        ("tin-tuc-quan-khu-su-doan", 14, [
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=S%C6%B0+%C4%91o%C3%A0n+5", "Sư đoàn 5"),
            ("qk7", "https://baoquankhu7.vn/", "Sư đoàn 5"),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=Trung+%C4%91o%C3%A0n+4", "Trung đoàn 4"),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=Trung+%C4%91o%C3%A0n+5", "Trung đoàn 5"),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=Qu%C3%A2n+khu+7", "Quân khu 7"),
            ("qk7", "https://baoquankhu7.vn/", None),
        ]),
        ("tin-tuc-quan-doi", 10, [
            ("qdnd", "https://www.qdnd.vn/quoc-phong-an-ninh", None),
        ]),
        ("tin-the-gioi", 10, [
            ("qdnd", "https://www.qdnd.vn/quoc-te", None),
            ("qk7", "https://vnexpress.net/the-gioi/quan-su", None),
            ("qk7", "https://vnexpress.net/the-gioi", None),
        ]),
        ("tin-tuc-trong-nuoc", 10, [
            ("qk7", "https://baochinhphu.vn/chinh-tri.htm", None),
            ("qk7", "https://vnexpress.net/thoi-su", None),
        ]),
        ("chuyen-doi-so", 10, [
            ("qk7", "https://vnexpress.net/so-hoa/cong-nghe", None),
            ("qk7", "https://vnexpress.net/khoa-hoc", None),
        ]),
        ("tuyen-truyen", 5, [
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=tuy%C3%AAn+truy%E1%BB%81n", None),
            ("qk7", "https://baoquankhu7.vn/", None),
        ]),
        ("hoc-tap-thuc-hanh-theo-bac", 5, [
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=H%E1%BB%93+Ch%C3%AD+Minh", None),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=B%C3%A1c+H%E1%BB%93", None),
        ]),
        ("guong-nguoi-tot-viec-tot", 5, [
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=g%C6%B0%C6%A1ng+s%C3%A1ng", None),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=d%C3%A2n+v%E1%BA%ADn", None),
        ]),
        ("phong-chong-dien-bien-hoa-binh", 5, [
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=di%E1%BB%85n+bi%E1%BA%BFn+h%C3%B2a+b%C3%ACnh", None),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=t%C6%B0+t%C6%B0%E1%BB%9Fng", None),
        ]),
        ("phong-chong-tu-dien-bien-tu-chuyen-hoa", 5, [
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=t%E1%BB%B1+chuy%E1%BB%83n+h%C3%B3a", None),
            ("qk7", "https://baoquankhu7.vn/tim-kiem?q=x%C3%A2y+d%E1%BB%B1ng+%C4%90%E1%BA%A3ng", None),
        ]),
    ]

    all_articles = []
    global_seen_urls = set()

    for cat_slug, target_count, sources in plan:
        print(f"\n=== Chuyen muc: {cat_slug} (muc tieu {target_count} bai) ===")
        cat_articles = []
        for src_type, list_url, kw in sources:
            if len(cat_articles) >= target_count:
                break
            domain = urlparse(list_url).netloc
            links = collect_links(list_url, domain, kw, limit=target_count * 2)
            for link in links:
                if len(cat_articles) >= target_count:
                    break
                if link in global_seen_urls:
                    continue
                global_seen_urls.add(link)
                idx = len(cat_articles) + 1
                art = (
                    extract_qk7_article(link, cat_slug, idx)
                    if src_type == "qk7"
                    else extract_qdnd_article(link, cat_slug, idx)
                )
                if art:
                    cat_articles.append(art)
                    print(f"  + [{idx}/{target_count}] {art['title'][:70]}")
                time.sleep(0.8)
        time.sleep(1.5)

        all_articles.extend(cat_articles)

    articles_json = OUT_DIR / "articles.json"
    with open(articles_json, "w", encoding="utf-8") as f:
        json.dump(all_articles, f, ensure_ascii=False, indent=2)

    with zipfile.ZipFile(BUNDLE_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.write(articles_json, "articles.json")
        for img_file in IMG_DIR.glob("*"):
            if img_file.is_file():
                zf.write(img_file, f"images/{img_file.name}")

    print(f"\n[DONE] Da dong goi {len(all_articles)} bai viet vao: {BUNDLE_PATH}")


if __name__ == "__main__":
    main()
