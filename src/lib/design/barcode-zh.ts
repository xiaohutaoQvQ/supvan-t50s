/** 在界面中翻译上游条码校验信息，保持编码器输出和协议测试不变。 */
export function barcodeMessageZh(text: string): string {
 const exact: Record<string, string> = {
  'Letters, digits and symbols, without accents.': '支持不带重音的英文字母、数字和符号。',
  '12 digits plus a check digit, which is added if you leave it out.': '输入 12 位数字，可省略第 13 位校验码，系统会自动补全。',
  '7 digits plus a check digit, which is added if you leave it out.': '输入 7 位数字，可省略第 8 位校验码，系统会自动补全。',
  '11 digits plus a check digit, which is added if you leave it out.': '输入 11 位数字，可省略第 12 位校验码，系统会自动补全。',
  '13 digits plus a check digit, which is added if you leave it out.': '输入 13 位数字，可省略第 14 位校验码，系统会自动补全。',
  'Capital letters, digits, spaces and - . $ / + %': '支持大写字母、数字、空格及 - . $ / + %。',
  'An even number of digits.': '请输入偶数位数字。',
  'Digits and - $ : / . + (start and stop letters A to D are optional).': '支持数字及 - $ : / . +，起止字符 A 至 D 可省略。',
  'Type what the barcode should contain.': '请输入条码内容。',
  'Type what the barcode should contain between the start and stop letters.': '请输入起止字符之间的条码内容。',
  'Start and stop letter A added.': '已自动添加起止字符 A。',
  'Many scanners ignore ITF codes with fewer than 6 digits.': '许多扫描器无法识别少于 6 位数字的 ITF 条码。',
  'Many scanners can’t read white bars on black.': '许多扫描器无法读取黑底白条的条码。',
  'Some of the bars are outside the printable part of the label, so this won’t scan. Move the barcode or make it smaller.': '部分条码超出可打印区域，将无法扫描；请移动或缩小条码。',
  'Most of the height of the bars is outside the printable part of the label, so this may not scan. Move the barcode.': '大部分条码高度超出可打印区域，可能无法扫描；请移动条码。'
 };
 if (exact[text]) return exact[text];
 const rules: [RegExp, (...args: string[]) => string][] = [
  [/^(.+) can only hold digits, not (.+)\.$/, (_, label, bad) => `${label} 仅支持数字，不支持 ${bad}。`],
  [/^(.+) needs an even number of digits; this has (\d+)\..*$/, (_, label, n) => `${label} 需要偶数位数字，目前为 ${n} 位。`],
  [/^(.+) needs (\d+) digits, or (\d+) with the check digit; this has (\d+)\.$/, (_, label, a, b, n) => `${label} 需要 ${a} 位数字，或含校验码共 ${b} 位；目前为 ${n} 位。`],
  [/^Check digit (.) added\.$/, (_, n) => `已添加校验码 ${n}。`],
  [/^The check digit \(the last one\) is (.) but should be (.)\..*$/, (_, a, b) => `校验码是 ${a}，应为 ${b}；请检查或省略最后一位以自动生成。`],
  [/^(.+) can't hold (.+)\.$/, (_, label, bad) => `${label} 不支持 ${bad}。`],
  [/^Code 39 only has capital letters, so this scans as (.+)$/, (_, val) => `Code 39 仅支持大写字母，扫描结果为 ${val}。`],
  [/^(.+) needs both a start and a stop letter \(A to D\), or neither\.$/, (_, label) => `${label} 的起始和结束字符（A 至 D）须同时提供或同时省略。`],
  [/^This can't be encoded as (.+)\.$/, (_, label) => `无法将内容编码为 ${label}。`],
  [/^No room for this content: the box has to be at least ([\d.]+) mm (wide|high), better ([\d.]+) mm\.$/, (_, a, side, b) => `空间不足：框的${side === 'wide' ? '宽度' : '高度'}至少为 ${a} mm，建议 ${b} mm。`],
  [/^No room for the bars: the box has to be at least ([\d.]+) mm (wide|high)\.$/, (_, n, side) => `条码空间不足：框的${side === 'wide' ? '宽度' : '高度'}至少为 ${n} mm。`],
  [/^The thinnest bars are one dot \(([^)]+)\), too fine for many scanners. Make the box at least ([\d.]+) mm (wide|high)\.$/, (_, dot, n, side) => `最细条纹仅一个点（${dot}），可能无法扫描。建议框的${side === 'wide' ? '宽度' : '高度'}至少为 ${n} mm。`]
 ];
 for (const [pattern, replace] of rules) if (pattern.test(text)) return text.replace(pattern, replace);
 return text;
}
