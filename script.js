// CYRASENSE Application Logic

// 1. Navigation & View Routing
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

navItems.forEach(item => {
    item.addEventListener('click', () => {
        // Remove active class from all nav items
        navItems.forEach(nav => nav.classList.remove('active'));
        // Add active class to clicked nav item
        item.classList.add('active');
        
        // Hide all views
        views.forEach(view => {
            view.classList.remove('active');
            view.classList.add('hidden');
        });
        
        // Show target view
        const targetId = item.getAttribute('data-target');
        const targetView = document.getElementById(targetId);
        targetView.classList.remove('hidden');
        targetView.classList.add('active');
    });
});

// 2. Local-First Database (Dexie.js)
const db = new Dexie("CyraSenseDB");
db.version(1).stores({
    logs: '++id, date, moods, symptoms' // Primary key and indexed props
});

// 3. Pill Selection Logic
const pills = document.querySelectorAll('.pill');
let currentLog = { moods: [], symptoms: [] };

pills.forEach(pill => {
    pill.addEventListener('click', () => {
        pill.classList.toggle('selected');
        
        const type = pill.getAttribute('data-type');
        const val = pill.getAttribute('data-val');
        
        if (pill.classList.contains('selected')) {
            if (type === 'mood') currentLog.moods.push(val);
            if (type === 'symp') currentLog.symptoms.push(val);
        } else {
            if (type === 'mood') currentLog.moods = currentLog.moods.filter(m => m !== val);
            if (type === 'symp') currentLog.symptoms = currentLog.symptoms.filter(s => s !== val);
        }
    });
});

// 4. Save Log Action
document.getElementById('save-log-btn').addEventListener('click', async () => {
    const today = new Date().toISOString().split('T')[0];
    
    try {
        await db.logs.add({
            date: today,
            moods: [...currentLog.moods],
            symptoms: [...currentLog.symptoms]
        });
        
        const status = document.getElementById('save-status');
        status.innerText = "Daily log saved securely on your device! ✅";
        
        setTimeout(() => {
            status.innerText = "";
            pills.forEach(p => p.classList.remove('selected'));
            currentLog = { moods: [], symptoms: [] };
        }, 3000);
        
    } catch (error) {
        console.error("Failed to save data locally:", error);
    }
});


// 5. Chat Widget Logic
const chatWidget = document.getElementById('cyra-chat');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');

function openChat() {
    chatWidget.classList.toggle('hidden');
}

function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;
    
    // Append User Message
    const userMsg = document.createElement('div');
    userMsg.className = 'message user-msg';
    userMsg.innerText = text;
    chatMessages.appendChild(userMsg);
    
    chatInput.value = '';
    
    // Simulate AI typing delay
    setTimeout(() => {
        const aiMsg = document.createElement('div');
        aiMsg.className = 'message ai-msg';
        aiMsg.innerText = generateMockAIResponse(text);
        chatMessages.appendChild(aiMsg);
        
        // scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);
}

// Map enter key to send
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Basic Fake AI responses for Hackathon Demo
function generateMockAIResponse(query) {
    const lowerQ = query.toLowerCase();
    
    if (lowerQ.includes('cramp') || lowerQ.includes('pain')) {
        return "Stomach cramps are very common during your phase. Applying a warm heating pad to your lower abdomen and practicing some gentle Yoga (check our Wellness Hub!) can provide immediate relief.";
    }
    if (lowerQ.includes('pcos') || lowerQ.includes('hair')) {
        return "I noticed you mentioned symptoms commonly linked to PCOS (like unwanted hair growth or irregular periods). CyraSense tracks these over time to provide a risk analysis. It's always a good idea to consult an endocrinologist for an official diagnosis.";
    }
    
    return "That's a great question. Balancing hormones takes time. Ensure you're eating anti-inflammatory foods today and getting plenty of rest.";
}


// 6. Generate Fake Calendar Grid on load
function initCalendar() {
    const grid = document.getElementById('calendar-grid');
    // generate 35 boxes (5 weeks)
    for(let i = 1; i <= 31; i++) {
        const div = document.createElement('div');
        div.className = 'cal-day';
        div.innerText = i;
        
        // mock some data
        if (i >= 12 && i <= 16) div.classList.add('period'); // Period phase
        if (i >= 24 && i <= 28) div.classList.add('fertile'); // Fertile window
        if (i === 14) div.classList.add('today'); // Today
        
        grid.appendChild(div);
    }
}
initCalendar();


// 7. Initialize Chart.js for mock Dashboard Stats
document.addEventListener("DOMContentLoaded", function() {
    const ctx = document.getElementById('symptomsChart').getContext('2d');
    const myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 3', 'Day 7', 'Day 10', 'Day 14'],
            datasets: [{
                label: 'Pain Level',
                data: [8, 5, 2, 1, 0],
                borderColor: '#ff477e',
                tension: 0.4,
                borderWidth: 3
            },
            {
                label: 'Energy',
                data: [3, 4, 7, 8, 9],
                borderColor: '#7b2cbf',
                tension: 0.4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: {
                legend: { labels: { color: 'white' } }
            }
        }
    });
});

// 8. ML Inference Mock
document.getElementById('run-inference-btn').addEventListener('click', () => {
    const scoreText = document.getElementById('pcos-score');
    const btn = document.getElementById('run-inference-btn');
    
    btn.innerText = "Running Model...";
    btn.disabled = true;
    
    // fake loading delay
    setTimeout(() => {
        scoreText.innerText = "22%";
        scoreText.style.color = "#ffaa00"; // Medium Risk color
        document.querySelector('.score-details h3').innerText = "Moderate Risk Analysis";
        
        btn.innerText = "Analysis Complete";
        setTimeout(()=> {
            btn.innerText = "Run New Analysis";
            btn.disabled = false;
        }, 3000)
    }, 2500);
});
