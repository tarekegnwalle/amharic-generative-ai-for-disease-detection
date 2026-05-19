// Amharic Infectious Disease Generative AI Assistant - Core Logic

class App {
    constructor() {
        this.dataset = window.diseaseDataset || [];
        this.categories = new Set();
        this.chatHistory = [];
        this.isRagEnabled = false;
        this.apiKey = localStorage.getItem('gemini_api_key') || '';
        
        // Settings
        this.initSettings();
        
        // UI Elements
        this.chatInput = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('send-btn');
        this.chatHistoryEl = document.getElementById('chat-history');
        this.themeToggle = document.getElementById('theme-toggle');
        this.contextIndicator = document.getElementById('context-indicator');
        this.contextCount = document.getElementById('context-count');
        
        // Initialize
        this.initDataset();
        this.initUIBindings();
        this.updateStats();
        this.populateExplorer();
        
        console.log(`Loaded ${this.dataset.length} diseases offline.`);
    }
    
    initSettings() {
        const apiKeyInput = document.getElementById('api-key');
        const enableRagToggle = document.getElementById('enable-rag');
        const saveBtn = document.getElementById('save-settings');
        const statusBadge = document.getElementById('ai-status');
        const statusText = statusBadge.querySelector('.status-text');
        
        if (this.apiKey) {
            apiKeyInput.value = this.apiKey;
        }
        
        this.isRagEnabled = localStorage.getItem('rag_enabled') === 'true';
        enableRagToggle.checked = this.isRagEnabled;
        
        this.updateStatusBadge();
        
        saveBtn.addEventListener('click', () => {
            this.apiKey = apiKeyInput.value.trim();
            this.isRagEnabled = enableRagToggle.checked;
            
            localStorage.setItem('gemini_api_key', this.apiKey);
            localStorage.setItem('rag_enabled', this.isRagEnabled);
            
            this.updateStatusBadge();
            
            const btn = saveBtn.innerHTML;
            saveBtn.innerHTML = "<i class='bx bx-check'></i> ተቀምጧል (Saved!)";
            saveBtn.style.background = "var(--success)";
            setTimeout(() => {
                saveBtn.innerHTML = btn;
                saveBtn.style.background = "var(--primary-color)";
            }, 2000);
        });
    }
    
    updateStatusBadge() {
        const statusBadge = document.getElementById('ai-status');
        const statusText = statusBadge.querySelector('.status-text');
        
        if (this.isRagEnabled && this.apiKey) {
            statusBadge.classList.remove('offline');
            statusBadge.classList.add('online');
            statusText.innerText = "ኦንላይን AI - Gemini RAG (Online)";
        } else {
            statusBadge.classList.remove('online');
            statusBadge.classList.add('offline');
            statusText.innerText = "ከመስመር ውጭ AI (Offline)";
        }
    }
    
    initDataset() {
        this.dataset.forEach(item => {
            if (item.category) this.categories.add(item.category);
        });
    }
    
    updateStats() {
        document.getElementById('total-diseases').innerText = this.dataset.length;
    }
    
    initUIBindings() {
        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');
                
                const targetId = item.getAttribute('data-target');
                document.querySelectorAll('.panel').forEach(p => p.classList.remove('active-panel'));
                document.getElementById(targetId).classList.add('active-panel');
            });
        });
        
        // Theme
        const html = document.documentElement;
        this.themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            html.setAttribute('data-theme', currentTheme === 'dark' ? 'light' : 'dark');
            this.themeToggle.innerHTML = currentTheme === 'dark' ? "<i class='bx bx-sun'></i>" : "<i class='bx bx-moon'></i>";
        });
        
        // Chat
        this.sendBtn.addEventListener('click', () => this.handleSend());
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSend();
        });
        
        // Modal
        document.querySelector('.close-modal').addEventListener('click', () => {
            document.getElementById('disease-modal').classList.remove('show');
        });
    }
    
    // --- SEARCH AND NLP LOGIC ---
    
    tokenize(text) {
        if (!text) return [];
        // Remove common Amharic and English punctuation
        let cleanText = text.replace(/[።፣፤፥፦፧\?\.,!]/g, ' ').toLowerCase();
        let tokens = cleanText.split(/\s+/).filter(w => w.length > 1);
        
        // Basic Amharic prefix stripping for search expansion
        let expandedTokens = [];
        tokens.forEach(w => {
            expandedTokens.push(w);
            if (w.length > 3) {
                // Strip common prefixes like የ, በ, ከ, ለ
                if (w.startsWith('የ') || w.startsWith('በ') || w.startsWith('ከ') || w.startsWith('ለ')) {
                    expandedTokens.push(w.substring(1));
                }
            }
        });
        return [...new Set(expandedTokens)]; // Remove duplicates
    }
    
    searchDataset(query) {
        const queryTokens = this.tokenize(query);
        if (queryTokens.length === 0) return [];
        
        // Define stop words that shouldn't heavily influence the score
        const stopWords = ['ምንድነው', 'ምንድን', 'ናቸው', 'ነው', 'እና', 'ወይም', 'እንዴት', 'መንስኤ', 'ምልክት', 'ህክምና'];
        
        const scoredResults = this.dataset.map(item => {
            let score = 0;
            const diseaseStr = item.disease_name.toLowerCase();
            const symptomStr = item.symptoms.toLowerCase();
            const causeStr = item.cause.toLowerCase();
            
            const diseaseTokens = this.tokenize(item.disease_name);
            
            queryTokens.forEach(qt => {
                // Give much less weight to question words / structure words
                let weight = stopWords.includes(qt) ? 0.5 : 5; 
                
                // Substring matches
                if (diseaseStr.includes(qt)) score += weight * 4;
                if (symptomStr.includes(qt)) score += weight * 1.5;
                if (causeStr.includes(qt)) score += weight;
                
                // Reverse substring (if qt is "የኮሌራ", check if disease tokens like "ኮሌራ" are inside "የኮሌራ")
                diseaseTokens.forEach(dt => {
                    if (dt.length > 2 && qt.includes(dt)) {
                        score += weight * 3;
                    }
                });
            });
            
            return { item, score };
        });
        
        // Filter out very low confidence matches
        return scoredResults.filter(r => r.score > 2) 
                            .sort((a, b) => b.score - a.score);
    }
    
    // --- CHAT LOGIC ---
    
    setQuery(text) {
        this.chatInput.value = text;
        this.handleSend();
    }
    
    async handleSend() {
        const query = this.chatInput.value.trim();
        if (!query) return;
        
        this.chatInput.value = '';
        this.appendMessage('user', query);
        this.showTypingIndicator();
        
        // 1. Search locally to find context
        const searchResults = this.searchDataset(query);
        const topResults = searchResults.slice(0, 3).map(r => r.item);
        
        // Update context indicator
        this.contextCount.innerText = searchResults.length;
        this.contextIndicator.classList.add('show');
        setTimeout(() => this.contextIndicator.classList.remove('show'), 3000);
        
        // 2. Generate Response
        let responseHTML = '';
        
        if (this.isRagEnabled && this.apiKey) {
            responseHTML = await this.generateOnlineRAG(query, topResults);
        } else {
            responseHTML = this.generateOfflineResponse(query, topResults, searchResults.length);
        }
        
        this.removeTypingIndicator();
        this.appendMessage('ai', responseHTML, true);
    }
    
    appendMessage(role, content, isHTML = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}-message`;
        
        const avatar = role === 'user' ? "<i class='bx bx-user'></i>" : "<i class='bx bx-bot'></i>";
        
        let contentHTML = isHTML ? content : `<p>${this.escapeHTML(content)}</p>`;
        
        msgDiv.innerHTML = `
            <div class="avatar">${avatar}</div>
            <div class="message-content">
                ${contentHTML}
            </div>
        `;
        
        this.chatHistoryEl.appendChild(msgDiv);
        this.chatHistoryEl.scrollTop = this.chatHistoryEl.scrollHeight;
    }
    
    showTypingIndicator() {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ai-message typing-indicator-wrapper`;
        msgDiv.id = "typing-indicator";
        msgDiv.innerHTML = `
            <div class="avatar"><i class='bx bx-bot'></i></div>
            <div class="message-content typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatHistoryEl.appendChild(msgDiv);
        this.chatHistoryEl.scrollTop = this.chatHistoryEl.scrollHeight;
    }
    
    removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }
    
    // --- OFFLINE GENERATION ---
    
    generateOfflineResponse(query, topResults, totalHits) {
        if (totalHits === 0) {
            return `<h3>ይቅርታ</h3><p>ለጥያቄዎ ("${this.escapeHTML(query)}") ከመረጃ ቋቴ ውስጥ ተስማሚ መልስ ማግኘት አልቻልኩም። እባክዎ ጥያቄዎን በሌላ መንገድ ለማቅረብ ይሞክሩ ወይም የበሽታውን ምልክቶች በዝርዝር ይፃፉ።</p>`;
        }
        
        let html = `<h3>ለጥያቄዎ የተገኘ መረጃ (${totalHits} በሽታዎች ተገኝተዋል)፡</h3>`;
        html += `<p>ከመረጃ ቋቱ መሠረት ለጠየቁት ጥያቄ በዋናነት የሚከተሉት በሽታዎች ተዛማጅ ናቸው፦</p>`;
        
        topResults.forEach((disease, index) => {
            html += `
                <div style="background: rgba(148, 163, 184, 0.05); padding: 12px; border-radius: 8px; margin-bottom: 12px; border-left: 4px solid var(--primary-color);">
                    <strong style="font-size: 16px; display: block; margin-bottom: 8px;">${index + 1}. ${this.escapeHTML(disease.disease_name)}</strong>
                    <p style="margin-bottom: 4px; font-size: 14px;"><strong>ምልክቶች፡</strong> ${this.escapeHTML(disease.symptoms)}</p>
                    <p style="margin-bottom: 4px; font-size: 14px;"><strong>ህክምና፡</strong> ${this.escapeHTML(disease.treatment)}</p>
                    <p style="font-size: 14px;"><strong>መንስኤ፡</strong> ${this.escapeHTML(disease.cause)}</p>
                </div>
            `;
        });
        
        html += `<p style="font-size: 12px; color: var(--text-secondary); margin-top: 12px;"><i class='bx bx-info-circle'></i> <em>ይህ መረጃ ለግንዛቤ ብቻ የቀረበ ነው እንጂ የህክምና ባለሙያን ምክር አይተካም።</em></p>`;
        
        return html;
    }
    
    // --- ONLINE GENERATION (GEMINI RAG) ---
    
    async generateOnlineRAG(query, topResults) {
        try {
            let contextText = topResults.map(d => `በሽታ: ${d.disease_name}\nምልክቶች: ${d.symptoms}\nህክምና: ${d.treatment}\nመንስኤ: ${d.cause}\nምድብ: ${d.category}`).join("\n\n");
            
            const prompt = `
You are an expert, professional Amharic Infectious Disease AI Assistant.
Use the following provided database records to answer the user's query in Amharic.
Be polite, highly professional, and format your output beautifully using Markdown (bolding, lists).
Do not hallucinate medical facts outside of the provided context. If the context does not contain the answer, say you don't have enough information in your database but provide general advice.
Always include a disclaimer that you are an AI and not a doctor.

[Database Context]
${contextText || "No specific matches found in database."}

[User Query]
${query}
`;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            });

            if (!response.ok) {
                throw new Error("API Error: " + response.statusText);
            }

            const data = await response.json();
            const rawText = data.candidates[0].content.parts[0].text;
            
            // Basic Markdown to HTML conversion
            return this.formatMarkdown(rawText);

        } catch (error) {
            console.error(error);
            return `<div style="color: var(--error); padding: 12px; background: rgba(239, 68, 68, 0.1); border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.2);">
                <strong><i class='bx bx-error'></i> RAG Error:</strong> Unable to reach Gemini API. Ensure your API key is correct and you have an internet connection. <br><br>
                <button class="chip" onclick="app.isRagEnabled = false; app.handleSend();">Try Offline Mode Instead</button>
            </div>`;
        }
    }
    
    // --- UTILITIES ---
    
    escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
    
    formatMarkdown(text) {
        // Simple markdown parsing for the AI output
        let html = text
            // Bold
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italic
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            // Headers
            .replace(/^### (.*$)/gim, '<h4>$1</h4>')
            .replace(/^## (.*$)/gim, '<h3>$1</h3>')
            // Lists
            .replace(/^\* (.*$)/gim, '<li>$1</li>')
            .replace(/^- (.*$)/gim, '<li>$1</li>')
            // Line breaks
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');
            
        // Wrap scattered lis in uls
        html = html.replace(/(<li>.*?<\/li>)/s, '<ul>$1</ul>');
        
        return `<p>${html}</p>`;
    }
    
    // --- EXPLORER DIRECTORY ---
    
    populateExplorer() {
        const grid = document.getElementById('disease-grid');
        const filter = document.getElementById('category-filter');
        const searchBox = document.getElementById('directory-search');
        
        // Populate filter
        Array.from(this.categories).sort().forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.innerText = cat;
            filter.appendChild(opt);
        });
        
        const renderGrid = (query = "", category = "all") => {
            grid.innerHTML = '';
            
            const filtered = this.dataset.filter(item => {
                const matchQ = query === "" || item.disease_name.toLowerCase().includes(query.toLowerCase()) || item.symptoms.toLowerCase().includes(query.toLowerCase());
                const matchC = category === "all" || item.category === category;
                return matchQ && matchC;
            });
            
            filtered.slice(0, 50).forEach(item => { // Limit to 50 for performance
                const card = document.createElement('div');
                card.className = 'disease-card';
                card.innerHTML = `
                    <span class="category">${this.escapeHTML(item.category)}</span>
                    <h3>${this.escapeHTML(item.disease_name)}</h3>
                    <p class="symptoms-preview">${this.escapeHTML(item.symptoms)}</p>
                    <div class="read-more">ሙሉ መረጃ (Details) <i class='bx bx-right-arrow-alt'></i></div>
                `;
                
                card.addEventListener('click', () => this.showModal(item));
                grid.appendChild(card);
            });
        };
        
        renderGrid();
        
        searchBox.addEventListener('input', (e) => renderGrid(e.target.value, filter.value));
        filter.addEventListener('change', (e) => renderGrid(searchBox.value, e.target.value));
    }
    
    showModal(item) {
        document.getElementById('modal-title').innerText = item.disease_name;
        document.getElementById('modal-category').innerText = item.category;
        document.getElementById('modal-cause').innerText = item.cause;
        document.getElementById('modal-symptoms').innerText = item.symptoms;
        document.getElementById('modal-treatment').innerText = item.treatment;
        
        document.getElementById('disease-modal').classList.add('show');
    }
}

// Initialize App
const app = new App();
