import CarouselUsecase from "@/module/carousel/application/carouselUsecase";
import CarouselRepoImpl from "@/module/carousel/presenter/carouselRepoImpl";
import CarouselViewModel from "@/module/carousel/presenter/carouselViewModel";
import { notFound } from "next/navigation";
import Image from "next/image";
import HeadInfo from "@/components/head-info";
import QuillViewer from "@/components/quill-viewer";
import { Link } from "@/navigation";
import type { Metadata } from "next";
import { cache } from "react";

type Props = {
  params: Promise<{ locale: string; id: string }>;
}

const getCarousel = cache((id: number) => new CarouselUsecase(new CarouselRepoImpl()).getCarouselInfo(id));

function getCarouselTitle(entity: { id: number; title: string; titleEn: string; content: string; contentEn: string }, locale: string) {
  const title = (locale === "en" ? entity.titleEn : entity.title).trim();
  if (title && !/^\d+$/.test(title)) return title;
  const content = (locale === "en" ? entity.contentEn : entity.content)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return content.slice(0, 60) || (locale === "en" ? `Homepage banner ${entity.id}` : `首頁橫幅 ${entity.id}`);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id, locale } = await props.params;
  if (!/^\d+$/.test(id)) return {};
  try {
    const entity = await getCarousel(Number(id));
    return { title: getCarouselTitle(entity, locale) };
  } catch {
    return {};
  }
}

export default async function CarouselPage(props: Props) {
  const params = await props.params;
  if (!/^\d+$/.test(params.id)) notFound();
  const idNum = Number(params.id);

  var viewModel: CarouselViewModel;
  try {
    const entity = await getCarousel(idNum);
    viewModel = new CarouselViewModel(entity);
  } catch (err) {
    notFound();
  }

  const isEn = params.locale === "en";
  const pageTitle = getCarouselTitle(viewModel, params.locale);
  const hasBannerDescription = idNum === 24;

  return (
    <>
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
        <h1>{pageTitle}</h1>
        <HeadInfo datetime={viewModel.releasedDate} />
      </div>
      <hr className="my-3" />
      <div className="w-full max-w-[60rem]">
        <Link id={hasBannerDescription ? "banner-image" : undefined} href={viewModel.imageUrl} target="_blank">
          <Image
            src={viewModel.imageUrl}
            alt={isEn ? `Homepage banner: ${pageTitle}` : `首頁橫幅：${pageTitle}`}
            width={960}
            height={540}
          />
          <span className="sr-only">{isEn ? "Opens in a new window" : "另開新視窗"}</span>
        </Link>
        {hasBannerDescription && (
          <a className="link" href="#banner-description">
            {isEn ? "Read the banner text description" : "閱讀橫幅文字說明"}
          </a>
        )}
      </div>
      <QuillViewer value={isEn ? viewModel.contentEn : viewModel.content} imageAlt={`${pageTitle}圖片`} newWindowText={isEn ? "Opens in a new window" : "另開新視窗"} />
      {hasBannerDescription && (
        <section id="banner-description" tabIndex={-1} lang="zh-Hant"
          className="mt-6 space-y-3 rounded-lg border p-4 readable-content">
          <h2>拒絕職場霸凌，共創友善職場（橫幅文字說明）</h2>
          <p>職場霸凌指同仁執行職務時，利用職務或權勢等不對等關係，逾越業務上必要且合理的範圍，持續以冒犯、威脅、冷落、孤立、侮辱或其他不當言行侵害他人身心健康。</p>
          <p>圖中列出言語攻擊、人際排擠、工作刁難、公開貶抑和心理壓力。例如嘲諷辱罵、排除在必要資訊之外、刻意過度派工或不派工、當眾否定專業，以及恐嚇或不當施壓。上述行為持續發生時，可能構成職場霸凌。</p>
          <p>遇到霸凌可保留對話、電子郵件及文件等紀錄，尋求信任的同事或主管協助，向校內窗口申訴，必要時尋求心理或其他專業協助。</p>
          <p>校內申訴窗口為人事室第三組，分機 57778，信箱 <a className="link" href="mailto:ncupay3@g.ncu.edu.tw">ncupay3@g.ncu.edu.tw</a>。窗口提供保密、專業與公正的協助。</p>
          <p><a className="link" href="https://reurl.cc/2aX449">觀看職場霸凌防治教育訓練影片</a></p>
          <a className="link" href="#banner-image">返回原始橫幅</a>
        </section>
      )}
    </>
  );
}
