import type { ImageDescription } from "@/components/image-descriptions";

export const imageDownloadDescriptions: Record<number, ImageDescription & { lang: string }> = {
  42: {
    lang: "en",
    title: "Health exam and work ID application for food service workers",
    paragraphs: [
      "Prepare the National Central University Work ID Application Form for Campus Vendor Employees and the Food Service Worker Health Exam Report. The required examinations are a skin exam, a stool test for typhoid, and a hepatitis A test.",
      "Submit both documents to the Health Center dietitian. If the report does not meet the requirements, provide the missing results or retake the required tests and resubmit the report.",
      "The dietitian reviews the documents and records the date of the health exam report on the application form. The Health Center keeps only the form. The vendor keeps the exam report on file for inspection.",
      "The Health Center forwards the annotated form to Asset Management, which issues the work ID card to restaurant staff.",
      "Asset Management: 03-4227151 ext. 57338. Health Center dietitian: 03-4227151 ext. 57272. Prepared by the NCU Health Center on November 18, 2026.",
    ],
  },
  41: {
    lang: "zh-Hant",
    title: "餐飲人員健康檢查及工作證申請流程",
    paragraphs: [
      "備妥國立中央大學校園福利廠商員工工作證申請書及餐飲從業人員體檢報告。體檢審核項目為皮膚、糞便傷寒及 A 型肝炎。",
      "將兩份文件交衛保組營養師審核。體檢不符合審核項目時，補齊項目或重新檢驗後再送審。",
      "審核通過後，衛保組在工作證申請表上註記體檢報告日期，僅收取工作證申請表，體檢報告由商家自行留存備查。衛保組將註記後的申請表轉交資產組，資產組承辦人製作工作證給餐廳同仁。",
      "資產組電話 03-4227151 分機 57338。衛保組營養師電話 03-4227151 分機 57272。中大衛保組製作，2026 年 11 月 18 日。",
    ],
  },
  40: {
    lang: "zh-Hant",
    title: "環校健走定位打卡問答",
    paragraphs: [
      "可用哪些瀏覽器？建議使用最新版 Chrome、Firefox 或 Safari。",
      "無法取得位置？確認手機或平板已開啟 GPS／定位功能。若已開啟卻仍無法定位，請允許瀏覽器存取位置；先前若按拒絕，可到裝置設定重新開啟瀏覽器定位權限。",
      "定位不準確？可短暫開啟 Wi-Fi，即使未連線也有助定位。開啟 Google 地圖，重新搜尋或確認所在地，並比對顯示位置是否與實際所在地相符。",
      "仍無法打卡？依序確認已開啟定位、允許瀏覽器存取位置、短暫開啟 Wi-Fi，並在 Google 地圖確認定位正確。關閉並重新開啟活動網頁，重新登入後再次打卡。",
      "以上方法都無效時，請截圖並提供裝置型號與瀏覽器資訊。聯絡衛保組黃護理師，電話 03-4227151 分機 57273，電子郵件 weiting0408@ncu.edu.tw。",
    ],
  },
};
