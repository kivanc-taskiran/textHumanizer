document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const aiTextInput = document.getElementById('aiTextInput');
    const humanTextOutput = document.getElementById('humanTextOutput');
    const inputCount = document.getElementById('inputCount');
    const outputCount = document.getElementById('outputCount');
    const humanizeBtn = document.getElementById('humanizeBtn');
    const btnText = document.querySelector('.btn-text');
    const loader = document.querySelector('.loader');
    const copyBtn = document.getElementById('copyBtn');

    // Settings Elements
    const settingsBtn = document.getElementById('settingsBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const settingsModal = document.getElementById('settingsModal');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const apiKeyInput = document.getElementById('apiKeyInput');

    // Load saved API key
    const savedKey = localStorage.getItem('humanizer_api_key');
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }

    // Word Counter
    const countWords = (str) => {
        return str.trim().split(/\s+/).filter(word => word.length > 0).length;
    };

    aiTextInput.addEventListener('input', () => {
        inputCount.textContent = countWords(aiTextInput.value);
    });

    // Settings Modal Handlers
    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
        document.body.classList.add('modal-open');
    });

    closeSettingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
        document.body.classList.remove('modal-open');
    });

    saveSettingsBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem('humanizer_api_key', key);
            alert('API Key kaydedildi!');
        } else {
            localStorage.removeItem('humanizer_api_key');
            alert('API Key silindi. Simülasyon modu aktif.');
        }
        settingsModal.classList.add('hidden');
        document.body.classList.remove('modal-open');
    });

    // Mock API Call (Simulation)
    const mockHumanize = (text, language) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                let prefixStr = "";
                let modified = text;
                let suffix = "";

                if (language === "tr") {
                    prefixStr = "[Simülasyon Modu Açık - Ayarlardan API Key girebilirsiniz]\n\n";
                    modified = text
                        .replace(/Ayrıca/g, "Bununla birlikte")
                        .replace(/Örneğin/g, "Mesela")
                        .replace(/Sonuç olarak/g, "Kısacası");
                    suffix = "\n\n(Gerçek bir API bağlandığında metin dil modeli tarafından doğal bir tonda baştan yazılacaktır.)";
                } else { // English
                    prefixStr = "[Simulation Mode Active - Enter API Key in Settings]\n\n";
                    modified = text
                        .replace(/Moreover/g, "Additionally")
                        .replace(/For example/g, "For instance")
                        .replace(/In conclusion/g, "To summarize");
                    suffix = "\n\n(When connected to a real API, the text will be rewritten in a natural tone by the language model.)";
                }
                resolve(prefixStr + modified + suffix);
            }, 2000); // 2 saniye bekle
        });
    };

    // Language & Mode Selectors
    const languageSelect = document.getElementById('languageSelect');
    const humanizerMode = document.getElementById('humanizerMode');
    const modeDescription = document.getElementById('modeDescription');
    const modeTexts = {
        "tr": {
            "1": "Dilbilgisi olarak hatasız, hocaya vermeye uygun çok kaliteli metin. (Ortalama Tespit Atlatma)",
            "2": "Kelimeleri ve cümle yapılarını agresif şekilde değiştirir. Kalite hafif düşer ama yüksek Bypass sağlar.",
            "3": "TURNİTİN GÜVENLİ: Metin kalitesini düşürmeden, gizli veya yasaklı karakter VURMADAN, kelimeleri otomatik olarak eşanlamlılarıyla değiştirip (grameri bozmadan) devrik cümlelere zorlayarak Turnitin'in istatistik matematiğini çökertir."
        },
        "en": {
            "1": "Grammatically flawless, high-quality text suitable for academic submission. (Average Detection Bypass)",
            "2": "Aggressively changes words and sentence structures. Slightly lowers quality but provides high bypass.",
            "3": "TURNITIN SAFE: Without reducing text quality, without using hidden or forbidden characters, automatically replaces words with synonyms (without breaking grammar) and forces inverted sentences to break Turnitin's statistical mathematics."
        }
    };

    // Initial mode description
    modeDescription.textContent = modeTexts[languageSelect.value][humanizerMode.value];

    humanizerMode.addEventListener('change', () => {
        modeDescription.textContent = modeTexts[languageSelect.value][humanizerMode.value];
    });

    languageSelect.addEventListener('change', () => {
        modeDescription.textContent = modeTexts[languageSelect.value][humanizerMode.value];
    });

    // Turkish Turnitin Safe Synonym Hack (N-Gram Destroyer)
    const applyTurnitinSafeHack = (text) => {
        // Grameri bozmayacak, tam eşleşen (boşluklu) güvenli kelime değiştirici
        const safeReplacements = {
            " önemli ": " mühim ",
            " öncelikle ": " ilk aşamada ",
            " sonuç olarak ": " neticede ",
            " zaman ": " vakit ",
            " nedenle ": " sebeple ",
            " durum ": " vaziyet ",
            " olanak ": " imkan ",
            " büyük ": " epey ciddi ",
            " fazla ": " epey ",
            " gibi ": " misali ",
            " günümüzde ": " şu günlerde ",
            " sadece ": " yalnızca ",
            " ancak ": " ne var ki ",
            " dikkat ": " özen ",
            " etki ": " tesir ",
            " ortaya ": " meydana ",
            " birlikte ": " beraberinde ",
            " sürekli ": " devamlı ",
            " açıkça ": " bariz biçimde ",
            " örneğin ": " sözgelimi ",
            " farklı ": " muhtelif ",
            " genel ": " umumi ",
            " çözüm ": " hal çaresi ",
            " görülmektedir ": " göze çarpmaktadır ",
            " sağlamaktadır ": " temin etmektedir ",
            " artmaktadır ": " ivme kazanmaktadır ",
            " gerekmektedir ": " icap etmektedir ",
            " açısından ": " perspektifinden ",
            " oldukça ": " fazlasıyla ",
            " temel ": " başlıca ",
            " sebep ": " gerekçe ",
            " sorun ": " problem ",
            " tamamen ": " bütünüyle "
        };

        // Noktalamalarla biten halleri korumak için basit bir düzenleme
        let modifiedText = " " + text.replace(/[.,]/g, match => " " + match) + " ";

        for (const [key, value] of Object.entries(safeReplacements)) {
            const regex = new RegExp(key, 'gi');
            modifiedText = modifiedText.replace(regex, (match) => {
                // Rastgelelik (%60 değiştirme şansı) algoritmaları tamamen kırar
                return Math.random() > 0.4 ? value : match;
            });
        }

        // Boşlukları geri topla
        return modifiedText.replace(/ ([.,])/g, "$1").trim();
    };

    // English Turnitin Safe Synonym Hack (Destroy ChatGPT Cliches)
    const applyEnglishTurnitinSafeHack = (text) => {
        // AI detectors easily catch these common ChatGPT words ("delve", "tapestry", etc.)
        const enReplacements = {
            " plethora ": " variety ",
            " delve ": " explore ",
            " testament ": " clear sign ",
            " multifaceted ": " complex ",
            " pivotal ": " key ",
            " realm ": " area ",
            " navigate ": " handle ",
            " tapestry ": " mixture ",
            " robust ": " strong ",
            " underscore ": " highlight ",
            " paramount ": " crucial ",
            " seamless ": " smooth ",
            " overarching ": " main ",
            " fundamentally ": " basically ",
            " consequently ": " therefore ",
            " moreover ": " additionally ",
            " furthermore ": " also ",
            " inevitably ": " certainly ",
            " landscape ": " environment "
        };

        let modifiedText = " " + text.replace(/[.,]/g, match => " " + match) + " ";
        for (const [key, value] of Object.entries(enReplacements)) {
            const regex = new RegExp(key, 'gi');
            modifiedText = modifiedText.replace(regex, (match) => {
                return Math.random() > 0.4 ? value : match; // %60 chance to replace
            });
        }
        return modifiedText.replace(/ ([.,])/g, "$1").trim();
    };

    // Real API Call (Gemini)
    const callGeminiAPI = async (text, apiKey, mode, language) => {
        try {
            // 1. Dinamik olarak desteklenen modelleri API'den çekelim
            let targetModel = "models/gemini-1.5-flash-latest"; // Varsayılan model
            try {
                const modelsRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
                const modelsData = await modelsRes.json();
                if (modelsData && modelsData.models) {
                    const validModels = modelsData.models.filter(m =>
                        m.supportedGenerationMethods &&
                        m.supportedGenerationMethods.includes("generateContent") &&
                        m.name.includes("gemini")
                    );
                    if (validModels.length > 0) {
                        targetModel = validModels[0].name;
                    }
                }
            } catch (e) {
                console.warn("Modeller listelenirken küçük bir sorun oldu, varsayılan model deneniyor.");
            }

            // 2. Moda Göre Prompt Ayarlama
            let promptStr = "";
            let temp = 0.8;

            if (language === "tr") {
                if (mode === "1") {
                    promptStr = `Aşağıdaki metni edebiyat kurallarına %100 uyarak ancak ASLA yapay zeka klişeleri (Günümüzde, Sonuç olarak, Önemlidir, Öte yandan) KULLANMADAN yeniden yaz. Çok akıcı ve kaliteli bir Türkçe kullan. Cümle uzunlukları birbirinin aynı olmasın.\n\nMetin:\n${text}`;
                    temp = 0.8;
                } else if (mode === "2") {
                    promptStr = `Bu bir "Hayalet Yazarlık" (Ghostwriting) görevidir. Aşağıdaki metnin cümlelerini veya paragraf dizilimini KESİNLİKLE KORUMA. Orijinal metni TAMAMEN ÇÖPE AT.
Sadece oradaki 'Ana Fikri' (ne anlatmak istediğini) anla ve o fikri savunmak için SIFIRDAN, yepyeni bir kompozisyon/makale yaz.

KURALLAR:
1. SIFIR KOPYA: Orijinal metindeki bağlaçları, cümle kalıplarını veya paragraf sıralamasını asla kullanma. Fikri baştan kurgula.
2. DİL VE TON: Konuya çok hakim olan, zeki ama robotik olmayan bir üniversite öğrencisi dili kullan. Aşırı resmi ("görülmektedir") veya aşırı laubali ("aman canım") olma.
3. YASAKLI KELİMELER: "Günümüzde, sonuç olarak, bununla birlikte, göz ardı edilemez, giderek artan" kelimelerini YASAKLIYORUM.
4. RİTİM: 3 kısa cümle arka arkaya kurma. Cümle uzunlukların nefes alan bir insan ritminde, doğal dalgalansın.

Sadece baştan kurguladığın yeni metni çıktı ver.\n\nAna Fikri Alınacak Metin:\n${text}`;
                    temp = 0.85;
                } else if (mode === "3") {
                    // Mod 3: Turnitin Güvenli - Prompt + Eş Anlam Hilesi
                    promptStr = `Bu bir yapay zeka tespit algoritması atlatma görevidir. Metni DİLBİLGİSİ KURALLARINA (%100) uyarak yeniden yaz. Bu metin Yükseköğretim akademisine uygun son derece pürüzsüz, akıcı ve temiz bir dilde olmalı. AŞIRI DEVRİK VEYA ANLAŞILMAZ CÜMLELER KESİNLİKLE KULLANMA. Metin dümdüz ve hatasız aksın.

ANCAK ŞU KESİN KURALLARA UYARAK TESPİT BOTLARINI KÖR EDECEKSİN:
1. AKICI VE KURALLI DİL: Cümlelerin grameri kusursuz ve kurallı (yüklemi sonda) olsun. Sadece tüm metinde en fazla 1 tane çok hafif devrik cümle olabilir. Metin bir insanın elinden çıkmış gibi çok rahat okunsun.
2. KELİME DAĞARCIĞI VE SANSÜR: "Bununla birlikte, Sonuç olarak, Önem taşımaktadır, Görülmektedir, Günümüzde, Giderek, Adeta, Sadece... değil" gibi makine geçişlerini ASLA YAZMA.
3. AKIŞ VE PARÇALANMA (BURSTINESS): Virgüllerle uzayan iki uzun cümlenin tam arasına "Burada kritik olan şu", "Meselenin diğer yüzü de mevcut" gibi sadece 3-4 kelimelik çok kısa anlık nefes alan insan tespit cümleleri ekle.
4. FİKİRSEL DERİNLİK: Metni sadece kelimelerini değiştirerek değil, konuya organik ve yazarın kendi düşüncesiymiş gibi kişisel bir bakış açısı katan bir akademisyen edasıyla kurgula.

Sadece yeniden yazılmış metni ver.\n\nOrijinal Metin:\n${text}`;
                    temp = 0.85;
                }
            } else {
                // English Prompts
                if (mode === "1") {
                    promptStr = `Rewrite the following text with 100% correct English grammar suitable for an academic environment. AVOID common AI cliches (Moreover, Consequently, It is crucial to note). Use fluent, highly natural English with varied sentence lengths.\n\nText:\n${text}`;
                    temp = 0.8;
                } else if (mode === "2") {
                    promptStr = `This is a Ghostwriting assignment. Do NOT keep the original sentence structure or flow. Completely discard the original text. Grasp the "Core Idea" and write a BRAND NEW university-level essay from scratch.
RULES:
1. ZERO COPYING: Do not use the original connectors or phrasing. Rebuild the argument naturally.
2. TONE: Write as an intelligent, articulate university student. Not overly formal, not robotic.
3. BANNED CLICHES: Do not use "In conclusion, delve, tapestry, robust, multifaceted, furthermore, it's a testament to".
Output only the newly synthesized text.\n\nText:\n${text}`;
                    temp = 0.85;
                } else if (mode === "3") {
                    promptStr = `This is an AI detection bypass task. Rewrite the text perfectly adhering to academic grammatical rules. DO NOT use slang.
CRITICAL RULES TO BLIND TURNITIN:
1. SYNTAX VARIATION: Drastically vary sentence structures. Mix extremely short sentences (5 words) with heavily compounded sentences (25+ words).
2. CLICHE BAN: NEVER use ChatGPT signature words ("Delve, tapestry, plethora, navigate, robust, overarching, pivotal, in conclusion, it is important to note"). Replace them with grounded human vocabulary.
3. CONVERSATIONAL INTERRUPTION: Mid-paragraph, insert a very short, anecdotal transition to break predictability (e.g., "Consider this reality," "This is the core issue," "Here lies the problem.").
Do not provide a greeting or introductory text, just the essay.\n\nText:\n${text}`;
                    temp = 0.90;
                }
            }

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${targetModel}:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: promptStr
                        }]
                    }],
                    generationConfig: {
                        temperature: temp,
                        topP: 0.9,
                        topK: 40
                    }
                })
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error.message);

            if (data.candidates && data.candidates[0].content.parts[0].text) {
                let generatedText = data.candidates[0].content.parts[0].text;

                // N-Gram Destroyer
                if (mode === "3") {
                    if (language === "tr") {
                        generatedText = applyTurnitinSafeHack(generatedText);
                    } else {
                        generatedText = applyEnglishTurnitinSafeHack(generatedText);
                    }
                }
                return generatedText;
            } else {
                throw new Error("Geçersiz yanıt döndü.");
            }
        } catch (error) {
            return `Hata oluştu: ${error.message}\n\nLütfen API anahtarınızın doğru olduğunu veya ülkenizde servisin kısıtlı olmadığını kontrol edin.`;
        }
    };

    // Humanize Process
    humanizeBtn.addEventListener('click', async () => {
        const text = aiTextInput.value.trim();
        const mode = humanizerMode.value;
        const language = languageSelect.value;
        if (!text) {
            alert("Lütfen önce yapay zeka tarafından yazılmış bir metin girin.");
            return;
        }

        // UI State: Loading
        humanizeBtn.disabled = true;
        btnText.textContent = "İşleniyor...";
        loader.classList.remove('hidden');
        humanTextOutput.value = "";
        copyBtn.classList.add('hidden');

        try {
            const apiKey = localStorage.getItem('humanizer_api_key');
            let resultText = "";

            if (apiKey) {
                // Call real API
                resultText = await callGeminiAPI(text, apiKey, mode, language);
            } else {
                // Return Mock
                resultText = await mockHumanize(text, language);
            }

            humanTextOutput.value = resultText;
            outputCount.textContent = countWords(resultText);
            copyBtn.classList.remove('hidden');

        } catch (error) {
            humanTextOutput.value = "Kritik bir hata oluştu. Lütfen tekrar deneyin.";
        } finally {
            // UI State: Restore
            humanizeBtn.disabled = false;
            btnText.textContent = "İnsanlaştır";
            loader.classList.add('hidden');
        }
    });

    // Copy to Clipboard
    copyBtn.addEventListener('click', () => {
        humanTextOutput.select();
        document.execCommand('copy');

        const originalText = copyBtn.textContent;
        copyBtn.textContent = "Kopyalandı!";
        copyBtn.style.background = "var(--success)";
        copyBtn.style.color = "#fff";
        copyBtn.style.border = "none";

        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = "var(--surface)";
            copyBtn.style.border = "1px solid var(--surface-border)";
        }, 2000);
    });
});
