/**
 * 协议内容配置
 *
 * 版本管理说明：
 * - 协议版本号由 `useAuth.tsx` 中的 `CURRENT_AGREEMENT_VERSION` 统一管理
 * - 更新协议内容后，记得同步增加版本号（如 1.0 → 1.1），
 *   所有已同意旧版本的用户将在下次登录时自动触发协议更新弹窗
 * - 后续法务定稿后，只需：
 *   1. 将 PDF 文件放到 public/agreements/ 目录下
 *   2. 把 mode 改为 'pdf'
 *   3. 把 pdfUrl 指向你的 PDF 路径
 *   即可完成替换，无需改其他代码。
 */

export interface AgreementSection {
  title: string;
  paragraphs: string[];
}

export interface AgreementConfig {
  /** 协议版本号，用于审计日志 */
  version: string;
  /** 'text' = 使用下方文本内容；'pdf' = 使用 PDF 文件渲染 */
  mode: 'text' | 'pdf';
  /** mode 为 'pdf' 时生效，路径相对于 public 目录 */
  pdfUrl: string;
  /** mode 为 'text' 时生效 */
  title: string;
  sections: AgreementSection[];
}

export const agreementConfig: AgreementConfig = {
  version: '1.0.0',
  mode: 'text',
  pdfUrl: '/agreements/privacy-and-cooperation-agreement.pdf',

  title: '隐私政策与合作说明',

  sections: [
    {
      title: '一、信息收集与使用',
      paragraphs: [
        '小展 AI 渠道管理后台（以下简称"本平台"）由付呗运营，面向渠道服务商提供设备管理、商户管理、业务数据及对账等服务。',
        '在您注册及使用本平台过程中，我们将收集以下信息：账号用户名、手机号码、服务商名称、操作日志等。上述信息仅用于身份验证、权限管理、业务统计及安全审计目的。',
        '我们承诺不会将您的个人信息出售或非法提供给第三方。在法律法规要求或为完成业务所必需的情况下，信息可能共享至付呗关联公司及合作支付机构。',
      ],
    },
    {
      title: '二、合作说明',
      paragraphs: [
        '本平台服务商体系分为省级服务商、市级服务商及区县级服务商三级。各级服务商享有相应的设备采购价格、激励政策及管理权限。',
        '服务商应遵守小展 AI 渠道管理规范，包括但不限于：合规推广、设备激活管理、商户资质审核、费用结算等。',
        '激励政策包括首台激活奖及阶梯铺设奖，具体规则以平台公示为准。激励金额按月结算，服务商可在对账中心查看结算明细。',
      ],
    },
    {
      title: '三、数据安全',
      paragraphs: [
        '本平台采用加密传输（HTTPS）及脱敏存储等技术手段保护您的数据安全。',
        '您应妥善保管账号密码，不得将账号转借他人。因账号泄露导致的损失由账号持有人承担。',
        '如发生安全事件，我们将在 72 小时内通过短信或站内信通知您。',
      ],
    },
    {
      title: '四、协议变更',
      paragraphs: [
        '本协议内容可能根据业务发展或法律法规要求进行更新。更新后的协议将在平台公示，您继续使用即视为同意。',
        '如不同意更新内容，您有权停止使用本平台并申请注销账号。',
      ],
    },
    {
      title: '五、联系我们',
      paragraphs: [
        '如对本协议有任何疑问，请联系：support@xiaozhan.ai 或拨打客服热线 400-xxx-xxxx。',
      ],
    },
  ],
};
