import { createHash } from "node:crypto";
import { contentImageDescriptions, type ImageDescription } from "./image-descriptions";
import "./quill.css";

const legacyTextColors: Record<string, string> = {
  red: "#990000",
  "#ff0000": "#990000",
  "rgb(255,0,0)": "#990000",
  "#e60000": "#990000",
  "rgb(230,0,0)": "#990000",
  "#ee0000": "#990000",
  "rgb(238,0,0)": "#990000",
  "#0066cc": "#004080",
  "rgb(0,102,204)": "#004080",
  "#057b7b": "#005454",
  "rgb(5,123,123)": "#005454",
};

const downloadLabels: Record<string, string> = {
  "11": "113-114學年度國立中央大學學生團體保險契約書（PDF）",
  "25": "三商美邦人壽學生團體保險申請單填寫範本（PDF）",
  "26": "三商美邦人壽學生團體保險申請單（PDF，僅需列印第一頁）",
  "32": "學生團體保險保障內容摘要表（PDF）",
  "34": "115-116學年度國立中央大學學生團體保險契約書（PDF）",
  "35": "遠雄人壽保險金申請書填寫範例（PDF）",
  "36": "遠雄人壽保險金申請書（PDF，第2頁可不印）",
  "37": "國立中央大學學生團體保險加退保作業流程說明（PDF）",
  "38": "學生團體保險拒保辦理流程說明及切結書（PDF）",
  "39": "中央大學申請學生團體保險理賠須知（遠雄，PDF）",
};

const decorativeImages = /^(?:https:\/\/health\.ncu\.edu\.tw)?\/api\/image\/(508|509)$/;

function getLinkLabel(attributes: string, content: string) {
  const href = attributes.match(/(?:^|\s)href\s*=\s*["']([^"']+)["']/i)?.[1]
    ?.replace(/&amp;/gi, "&")
    .replace(/[\t\r\n]/g, "")
    .trim();
  if (!href) return;

  const label = content.replace(/<[^>]*>/g, "").replace(/&amp;/gi, "&").trim();
  if (/^\[\s*(點我下載|填寫範本下載)\s*\]$/.test(label)) {
    const id = href.match(/^(?:https:\/\/health\.ncu\.edu\.tw)?\/api\/download\/(\d+)$/)?.[1];
    return id ? downloadLabels[id] : undefined;
  }
  if (label !== href) return;

  if (href === "https://hrpts.osha.gov.tw/Home/CertifiedHospInfoSearch") return "勞工體格及健康檢查認可醫療機構查詢";
  if (href === "https://ncuxms.ncu.edu.tw/") return "NCUx 雲端課程平台";
  if (href === "https://reurl.cc/VnVYaR") return "大一 CPR 實體技術考試示範影片";
  if (href.startsWith("https://www.fda.gov.tw/TC/PublishOtherEpaperContent.aspx?id=1631&tid=5709")) {
    return "食藥署原文：運動傷害！冷熱敷怎麼用才不會適得其反？";
  }
}

function normalizeHeadings(value: string) {
  const sourceLevels: number[] = [];
  return value.replace(/<h([1-6])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi, (_tag, level, attributes, content) => {
    if (!content.replace(/<[^>]+>|&nbsp;|&#160;/gi, "").trim() && !/<img\b/i.test(content)) return "";
    const sourceLevel = Number(level);
    while (sourceLevels.length && sourceLevels[sourceLevels.length - 1] >= sourceLevel) sourceLevels.pop();
    sourceLevels.push(sourceLevel);
    const headingLevel = Math.min(6, sourceLevels.length + 1);
    return `<h${headingLevel}${attributes}>${content}</h${headingLevel}>`;
  });
}

function escapeAttribute(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getImageDescription(source: string) {
  const imageId = source.match(/^(?:https:\/\/health\.ncu\.edu\.tw)?\/api\/image\/(\d+)$/)?.[1];
  if (imageId) return contentImageDescriptions[imageId];
  const embeddedPng = source.match(/^data:image\/png;base64,(.+)$/i)?.[1];
  if (!embeddedPng) return;
  const digest = createHash("sha256").update(Buffer.from(embeddedPng, "base64")).digest("hex");
  return contentImageDescriptions[digest];
}

function normalizeHtml(value: string, imageAlt: string, imageDescriptionId: string | undefined, newWindowText: string) {
  const normalized = normalizeHeadings(value)
    .replace(/<([a-z][\w-]*)\b([^>]*?)\sstyle=(["'])([\s\S]*?)\3([^>]*)>/gi, (_tag, name, before, quote, style, after) => {
      const corrected = style.replace(/(^|;)\s*color\s*:\s*([^;]+)/gi, (declaration: string, separator: string, color: string) => {
        const replacement = legacyTextColors[color.replace(/\s/g, "").toLowerCase()];
        return replacement ? `${separator} color: ${replacement}` : declaration;
      });
      return `<${name}${before} style=${quote}${corrected}${quote}${after}>`;
    })
    .replace(/<img\b(?![^>]*\balt=)([^>]*)>/gi, `<img alt="${escapeAttribute(imageAlt)}"$1>`)
    .replace(
      /<a\b([^>]*)>([\s\S]*?)<\/a>/gi,
      (_match, attributes, content) => {
        const label = getLinkLabel(attributes, content);
        const opensNewWindow = /(?:^|\s)target=["']_blank["']/i.test(attributes);
        const notice = opensNewWindow && !content.includes(newWindowText)
          ? `<span class="sr-only">（${escapeAttribute(newWindowText)}）</span>`
          : "";
        return `<a${attributes}>${label ? escapeAttribute(label) : content}${notice}</a>`;
      }
    );

  if (!imageDescriptionId) return normalized;
  return normalized.replace(
    /<img\b(?![^>]*\baria-describedby=)([^>]*)>/gi,
    `<img aria-describedby="${escapeAttribute(imageDescriptionId)}"$1>`
  );
}

export default function QuillViewer({
  value,
  imageAlt = "內容圖片",
  imageDescriptionId,
  newWindowText = "另開新視窗",
}: {
  value: string;
  imageAlt?: string;
  imageDescriptionId?: string;
  newWindowText?: string;
}) {
  const descriptions: ImageDescription[] = [];
  const html = normalizeHtml(value, imageAlt, imageDescriptionId, newWindowText).replace(
    /<img\b([^>]*)>/gi,
    (image, attributes: string) => {
      const source = attributes.match(/(?:^|\s)src=["']([^"']+)["']/i)?.[1];
      if (!source) return image;
      if (decorativeImages.test(source)) {
        return `<img${attributes.replace(/\salt=["'][^"']*["']/gi, "")} alt="">`;
      }
      const description = getImageDescription(source);
      if (!description) return image;

      const index = descriptions.push(description);
      const imageAttributes = attributes.replace(/\s(?:alt|id)=["'][^"']*["']/gi, "");
      return `<img${imageAttributes} id="content-image-${index}" tabindex="-1" alt="${escapeAttribute(description.title)}"><a class="link" lang="zh-Hant" href="#content-description-${index}">閱讀文字說明：${escapeAttribute(description.title)}</a>`;
    }
  );
  return (
    <>
      <section className="mt-6 ql-editor readable-content !p-0" dangerouslySetInnerHTML={{ __html: html }} />
      {descriptions.map(({ title, paragraphs }, index) => (
        <section key={index} id={`content-description-${index + 1}`} tabIndex={-1}
          lang="zh-Hant" className="mt-6 space-y-3 rounded-lg border p-4 readable-content">
          <h2>{title}（文字說明）</h2>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <a className="link" href={`#content-image-${index + 1}`}>返回圖片：{title}</a>
        </section>
      ))}
    </>
  );
}
