# dsh-permit-report-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन रीड-ओनली लोकल प्लगइन
<!-- /automd:compat -->

## परिचय

`dsh-permit-report-check` प्रशासनिक लाइसेंसिंग डेस्क और अनुपालन अधिकारियों के लिए एक ऑफ़लाइन, रीड-ओनली DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML प्रशासनिक परमिट प्रोसेसिंग लेजर पढ़ता है और `rules/permit-report-check.yaml` (`PR-001`–`PR-007`, संस्करण `2026.1`) के विरुद्ध आवश्यक सामग्री जमा करने, स्वीकृति-निर्णय तिथियों के क्रम, वादा की गई नियत तिथि (`dueAt`), संस्थागत निर्णय शब्दावली, अनुमोदन पर प्रमाणपत्र संख्या, हेडर आवेदक/विषय घोषणा और डुप्लिकेट प्रविष्टियों की पंक्ति-दर-पंक्ति जांच करता है।

> **वैधानिक समय-सीमा एवं विधि-संस्करण सूचना**: वैधानिक समय-सीमाएं कार्यदिवसों, विस्तार और सुनवाई/परीक्षण अपवादों पर निर्भर करती हैं; इसलिए यह प्लगइन कोई वैधानिक दिवस संख्या हार्डकोड नहीं करता। `PR-003` केवल लेजर में दर्ज `dueAt` से तुलना करता है और `legalDays` नहीं पढ़ता। संदर्भ जांच 2003 के पाठ पर आधारित है (2019 संशोधन संलग्न नहीं), इसलिए सभी नियम `warn` या `info` पर सीमित हैं।

![dsh-permit-report-check टूल कार्ड स्क्रीनशॉट](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. चैट में बंडल क्विकस्टार्ट सैंपल (`samples/quickstart/input/PR-001-unsafe.json`) चलाएं:

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. लोकल रिपॉज़िटरी से ऑफ़लाइन परिणाम पुनः प्राप्त करने के लिए:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (पूरा आउटपुट `samples/quickstart/expected/result.json` में)।

![क्विकस्टार्ट स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **सामग्री जमा व प्रमाणपत्र संख्या पूर्णता (`PR-001`, `PR-005`)**: `requiredItems` वाली प्रत्येक पंक्ति में `submittedItems` और अनुमोदन निर्णय में `certificateNo` की जांच।
- **तिथि क्रम जांच (`PR-002`, `PR-003`)**: `acceptedAt <= decidedAt` और `decidedAt` का `acceptedAt` व `dueAt` के बीच होना सत्यापित करता है।
- **हेडर पूर्णता, विशिष्टता व निर्णय शब्दावली (`PR-006`, `PR-007`, `PR-004`)**: हेडर `applicant`/`matter` जांच, डुप्लिकेट `permitType` पहचान और संस्थागत `values` सूची (डिफ़ॉल्ट खाली → `skipped`)।
- **17-कॉलम मानकीकरण**: चीनी/अंग्रेज़ी शीर्षकों को 17 मानक फ़ील्ड में मैप करता है और अज्ञात तालिकाओं को सुरक्षित रूप से अस्वीकार करता है।
- **ऑफ़लाइन व शून्य साइड इफ़ेक्ट**: शुद्ध ESM, कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं, मूल फ़ाइल में कोई परिवर्तन नहीं।

## कार्यप्रणाली

![dsh-permit-report-check वर्कफ़्लो आरेख](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

प्लगइन `permit_report_check` टूल पंजीकृत करता है, `file` या `material` से JSON/YAML लेजर पढ़कर 17 कॉलम में सामान्यीकृत करता है, 7 नियम चलाता है और `issues[]`, `skipped[]`, `markdown` तथा `reportJson` लौटाता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | मुख्य पैरामीटर |
|---|---|---|
| `permit_report_check` | परमिट लेजर पर `PR-001`–`PR-007` पूर्णता और तिथि जांच | `file`, `material`, `rulesFile`, `only` |

पूर्ण स्कीमा और नियम तालिका के लिए [docs/configuration.md](docs/configuration.md) देखें। परिणाम मानक DSH टूल कार्ड में दिखते हैं।

## कॉन्फ़िगरेशन

सभी 5 प्लगइन कुंजियां (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / profile patch में सेट की जा सकती हैं; नियम-स्तरीय पैरामीटर `rules/permit-report-check.yaml` में रहते हैं। विवरण [docs/configuration.md](docs/configuration.md) में देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **अनुमतियां**: केवल उपयोगकर्ता द्वारा निर्दिष्ट लोकल लेजर फ़ाइल पढ़ता है (`writes: []`, `network: false`, `external: []`)।
- **लाइसेंसिंग व कानूनी सीमा**: केवल लेजर के भीतर की कमियां व तिथि असंगतियां दर्शाता है; वैधानिक विलंब या निर्णय की वैधता तय नहीं करता।
- **पारदर्शी स्किप**: `PR-004` (`values` खाली), `PR-003` (`dueAt` अनुपस्थित) और `PR-007` (`permitType` अनुपस्थित) स्पष्ट रूप से `skipped` में दर्ज होते हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **रनटाइम**: Windows / macOS / Linux पर पूर्णतः ऑफ़लाइन लोकल निष्पादन

## विस्तार और उन्नत उपयोग

- **संस्थागत निर्णय शब्दावली**: `rules/permit-report-check.yaml` की प्रति बनाकर `PR-004` में `values` भरें और `rulesFile` के माध्यम से लोड करें।
- **लक्षित नियम जांच**: `only: ["PR-002", "PR-005"]` देकर तिथि क्रम और प्रमाणपत्र संख्या की त्वरित जांच करें।

## FAQ

**Q: यदि `dueAt` खाली है, तो क्या `PR-003` `legalDays` से गणना करेगा?**
A: नहीं। `PR-003` कभी `legalDays` नहीं पढ़ता और `dueAt` खाली होने पर `skipped` में चला जाता है।

**Q: दो समानांतर आवेदनों में समान `permitType` होने पर क्या करें?**
A: `PR-007` मानव समीक्षा हेतु डुप्लिकेट चिह्नित करता है; समानांतर आवेदनों को स्पष्ट रूप से अलग करें।

**Q: डिफ़ॉल्ट सैंपल में `PR-004` `skipped` क्यों है?**
A: एजेंसियों की शब्दावली भिन्न होती है, इसलिए `values` डिफ़ॉल्ट रूप से खाली है।

## इकोसिस्टम और अंतर-संचालन

यह PerryLink DeepSeek Harness प्लगइन परिवार का हिस्सा है और `dsh-eia-guide-check` व `dsh-pipeline-check` के साथ काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। विवरण [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) में देखें। [Apache-2.0](LICENSE) लाइसेंस।
