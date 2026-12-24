# dsh-permit-report-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,445** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-permit-report-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-permit-report-check` प्रशासनिक लाइसेंसिंग डेस्क और अनुपालन अधिकारियों के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML प्रशासनिक-परमिट प्रसंस्करण लेजर (आवेदक हेडर और प्रति आवेदन एक पंक्ति) पढ़ता है और सूचीबद्ध आवश्यक सामग्री की प्रस्तुति ट्रैकिंग, स्वीकृति-पूर्व-निर्णय क्रम, लेजर में दर्ज वादा की गई देय तिथियों के विरुद्ध संगति, संस्थागत निर्णय शब्दावली, स्वीकृतियों पर परमिट प्रमाणपत्र संख्या, हेडर आवेदक/विषय घोषणाओं और डुप्लिकेट परमिट-आइटम पहचान के लिए `rules/permit-report-check.yaml` (`2026.1`) के `PR-001` से `PR-007` नियमों का मूल्यांकन करता है।

> **वैधानिक समय-सीमा और कानून-संस्करण सूचना**: चीन के प्रशासनिक लाइसेंसिंग कानून के तहत वैधानिक समय-सीमाएँ कार्य दिवसों में गिनी जाती हैं (अनुच्छेद 82), बढ़ाई जा सकती हैं (अनुच्छेद 42), और सुनवाई, निरीक्षण व विशेषज्ञ समीक्षा को बाहर रखती हैं (अनुच्छेद 45)। इसलिए यह प्लगइन कभी वैधानिक दिन-गिनती हार्डकोड नहीं करता: `PR-003` केवल लेजर की अपनी वादा तिथि (`dueAt`) से तुलना करता है और `legalDays` को अनदेखा करता है। संदर्भ सत्यापन ने 2019 संशोधन के बिना 2003 के प्रख्यापित पाठ की समीक्षा की, इसलिए सभी नियम `warn` या `info` तक सीमित हैं।

![dsh-permit-report-check tool card screenshot](docs/assets/dsh-permit-report-check-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-permit-report-check
```

2. चैट में बंडल किया गया क्विकस्टार्ट नमूना (`samples/quickstart/input/PR-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. रिपॉज़िटरी डायरेक्टरी से ऑफ़लाइन अपेक्षित आउटपुट पुनरुत्पादित करने के लिए:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

अपेक्षित सारांश: `permit_report_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 1` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![Quickstart screenshot](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **प्रस्तुति और प्रमाणपत्र-संख्या क्लोज़र (`PR-001`, `PR-005`)**: सत्यापित करता है कि `requiredItems` सूचीबद्ध करने वाली हर पंक्ति `submittedItems` दर्ज करती है और स्वीकृति चिह्न से मेल खाने वाली हर पंक्ति में `certificateNo` शामिल है।
- **स्वीकृति, निर्णय और वादा-समय-सीमा कालक्रम (`PR-002`, `PR-003`)**: पुष्टि करता है कि `acceptedAt` तिथि `decidedAt` से बाद की नहीं है (उसी दिन को समय पर मानता है) और `decidedAt` `acceptedAt` व `dueAt` के बीच है; अपार्स करने योग्य तिथियाँ स्पष्ट रूप से चिह्नित होती हैं।
- **हेडर पूर्णता, अद्वितीयता और निर्णय शब्दावली (`PR-006`, `PR-007`, `PR-004`)**: हेडर में `applicant` और `matter` जाँचता है, डुप्लिकेट `permitType` प्रविष्टियाँ (स्पेस अनदेखा) पहचानता है और संस्थागत निर्णय शब्दावली (`values`, डिफ़ॉल्ट खाली और `skipped` में दर्ज) का समर्थन करता है।
- **फेल-फास्ट गार्ड सहित 17-कॉलम सामान्यीकरण**: चीनी और अंग्रेजी हेडर को 17 मानक फ़ील्ड में सामान्य करता है और अपरिचित तालिकाओं को चुपचाप पास करने के बजाय अस्वीकार करता है।
- **ऑफ़लाइन और शून्य दुष्प्रभाव**: बिना नेटवर्क कॉल, मॉडल कॉल या स्रोत लेजर संशोधन के शुद्ध ESM।

## कार्यप्रणाली

![dsh-permit-report-check workflow diagram](docs/assets/dsh-permit-report-check-flow-v5-light.svg)

प्लगइन एकल टूल `permit_report_check` पंजीकृत करता है। यह `file` या इनलाइन `material` से JSON या YAML लेजर लोड करता है, हेडर को 17 मानक फ़ील्ड में सामान्य करता है, `rules/permit-report-check.yaml` के सभी 7 नियमों का मूल्यांकन करता है और प्रत्येक नियम को `issues[]`, `skipped[]` या स्वच्छ पास में भेजता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
|---|---|---|
| `permit_report_check` | परमिट प्रसंस्करण लेजर पर `PR-001`–`PR-007` क्लोज़र और कालक्रम जाँच चलाएँ | `file`, `material`, `rulesFile`, `only` |

सभी प्लगइन कुंजियों, टूल पैरामीटर, 7-नियम तालिका और लेजर स्कीमा उदाहरणों के लिए [docs/configuration.md](docs/configuration.md) देखें। प्लगइन कस्टम UI पैनल या स्लैश कमांड जोड़े बिना मानक DSH टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

सभी 5 प्लगइन कुंजियाँ (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) `cordis.yml` / प्रोफ़ाइल पैच में कॉन्फ़िगर की जा सकती हैं। नियम-स्तरीय पैरामीटर (`PR-004` निर्णय शब्दावली, `PR-005` स्वीकृति चिह्न, `PR-006` आवश्यक हेडर फ़ील्ड) `rules/permit-report-check.yaml` में रहते हैं। पूर्ण विवरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय लेजर फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क अनुरोध, मॉडल कॉल या डिस्क लेखन नहीं।
- **लाइसेंसिंग और कानूनी सीमा**: केवल आंतरिक लेजर अंतराल और तिथि असंगतियाँ दिखाता है; यह आधिकारिक सेवा गाइड से सामग्री की तुलना, निर्णय वैधता मूल्यांकन या वैधानिक देरी का निर्धारण नहीं करता।
- **पारदर्शी स्किपिंग**: `PR-004` (खाली `values`), `PR-003` (गायब `dueAt`) और `PR-007` (गायब `permitType`) स्पष्ट रूप से `skipped` में रिपोर्ट होते हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज प्रबंधक**: `pnpm@11.7.0`
- **रनटाइम**: Windows, macOS और Linux पर पूर्णतः ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **संस्थागत निर्णय शब्दावली कॉन्फ़िगर करें**: `rules/permit-report-check.yaml` कॉपी करें, `PR-004` के लिए `values` भरें (और वैकल्पिक रूप से `PR-006` में `window` जोड़ें), फिर `rulesFile` से लोड करें।
- **लक्षित नियम रन**: तिथि क्रम और प्रमाणपत्र-संख्या क्लोज़र पर ध्यान देने के लिए टूल कॉल में `only: ["PR-002", "PR-005"]` पास करें।

## अक्सर पूछे जाने वाले प्रश्न

**प्र: यदि `dueAt` खाली है, तो क्या `PR-003` `legalDays` से समय-सीमा की गणना करेगा?**
उ: नहीं। वैधानिक समय-सीमाएँ कार्य दिवसों, विस्तारों और बहिष्करणों पर निर्भर करती हैं; `PR-003` कभी `legalDays` नहीं पढ़ता और `dueAt` खाली होने पर `skipped` में रिपोर्ट होता है।

**प्र: यदि दो समानांतर परमिट आवेदन समान `permitType` साझा करते हैं तो क्या होगा?**
उ: `PR-007` मानव पुष्टि के लिए डुप्लिकेट चिह्नित करता है; वैध पंक्तियाँ हटाने के बजाय परमिट या सामग्री कॉलम में समानांतर आवेदनों को अलग करें।

**प्र: डिफ़ॉल्ट नमूने में `PR-004` स्किप क्यों है?**
उ: निर्णय की शब्दावली एजेंसियों के अनुसार बदलती है, इसलिए कॉन्फ़िगर होने तक `PR-004` खाली `values` सूची के साथ आता है।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

`dsh-permit-report-check` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन) का हिस्सा है और [dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check) व [dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check) जैसे अनुमोदन व परियोजना-अनुपालन प्लगइन का पूरक है। पूर्ण कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। अधिक विवरण के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
