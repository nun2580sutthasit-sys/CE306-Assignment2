const currencyOne = document.getElementById('currency-one');
const amountOne = document.getElementById('amount-one');
const currencyTwo = document.getElementById('currency-two');
const amountTwo = document.getElementById('amount-two');
const rateEl = document.getElementById('rate');
const lastUpdatedEl = document.getElementById('last-updated');
const clearBtn = document.getElementById('clear-btn');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

let exchangeRates = {};
let historyData = [];

// ดึงข้อมูลอัตราแลกเปลี่ยนจาก API
async function fetchRates() {
    try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await res.json();
        exchangeRates = data.rates;
        
        // โจทย์ที่ 4: แสดงเวลาที่อัปเดตล่าสุด
        const updateDate = new Date(data.time_last_update_utc);
        lastUpdatedEl.innerHTML = `<i class="fa-regular fa-clock"></i> เวลาที่อัปเดตล่าสุด: ${updateDate.toLocaleString('th-TH')}`;
        
        updateRateText();
    } catch (error) {
        lastUpdatedEl.innerHTML = `<i class="fa-solid fa-circle-exclamation" style="color:#ef4444;"></i> ไม่สามารถดึงข้อมูลอัตราแลกเปลี่ยนได้`;
    }
}

function updateRateText() {
    const rate1 = exchangeRates[currencyOne.value];
    const rate2 = exchangeRates[currencyTwo.value];
    if (rate1 && rate2) {
        const rate = (rate2 / rate1).toFixed(4);
        rateEl.innerText = `1 ${currencyOne.value} = ${rate} ${currencyTwo.value}`;
    }
}

// โจทย์ที่ 1: แปลงจาก ต้นทาง (amount-one) ไป ปลายทาง (amount-two)
function calculateFromOne() {
    const from = currencyOne.value;
    const to = currencyTwo.value;
    const val = parseFloat(amountOne.value);

    if (isNaN(val) || val <= 0) {
        amountTwo.value = '';
        return;
    }

    const rate1 = exchangeRates[from];
    const rate2 = exchangeRates[to];
    const result = (val / rate1) * rate2;
    
    amountTwo.value = result.toFixed(2);
    updateRateText();
}

// โจทย์ที่ 1: แปลงย้อนกลับจาก ปลายทาง (amount-two) ไป ต้นทาง (amount-one)
function calculateFromTwo() {
    const from = currencyOne.value;
    const to = currencyTwo.value;
    const val = parseFloat(amountTwo.value);

    if (isNaN(val) || val <= 0) {
        amountOne.value = '';
        return;
    }

    const rate1 = exchangeRates[from];
    const rate2 = exchangeRates[to];
    const result = (val / rate2) * rate1;
    
    amountOne.value = result.toFixed(2);
    updateRateText();
}

// โจทย์ที่ 2: เพิ่มประวัติการแปลงเงิน
function addHistory() {
    const val1 = amountOne.value;
    const val2 = amountTwo.value;

    if (!val1 || !val2 || parseFloat(val1) <= 0) return;

    const recordText = `${parseFloat(val1).toLocaleString()} ${currencyOne.value} → ${parseFloat(val2).toLocaleString()} ${currencyTwo.value}`;

    // ไม่เก็บบันทึกซ้ำรายการเดิมล่าสุด
    if (historyData.length > 0 && historyData[0] === recordText) return;

    historyData.unshift(recordText); // เพิ่มรายการไว้บนสุด
    if (historyData.length > 10) {
        historyData.pop(); // เก็บไม่เกิน 10 รายการ
    }

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    
    if (historyData.length === 0) {
        historyList.innerHTML = `<li class="empty-msg">ยังไม่มีประวัติการแปลงเงิน</li>`;
        return;
    }

    historyData.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${item}</span> <i class="fa-solid fa-check" style="color: #22c55e;"></i>`;
        historyList.appendChild(li);
    });
}

// โจทย์ที่ 3: ปุ่มล้างข้อมูล Input
clearBtn.addEventListener('click', () => {
    amountOne.value = '';
    amountTwo.value = '';
    updateRateText();
});

// โจทย์ที่ 2: ปุ่มล้างประวัติ
clearHistoryBtn.addEventListener('click', () => {
    historyData = [];
    renderHistory();
});

// Event Listeners การคำนวณสองทิศทาง
amountOne.addEventListener('input', calculateFromOne);
amountTwo.addEventListener('input', calculateFromTwo);
currencyOne.addEventListener('change', () => { calculateFromOne(); addHistory(); });
currencyTwo.addEventListener('change', () => { calculateFromOne(); addHistory(); });

// บันทึกประวัติเมื่อคลิกออกจากช่องกรอก
amountOne.addEventListener('blur', addHistory);
amountTwo.addEventListener('blur', addHistory);

// เริ่มทำงานเมื่อเปิดหน้าเว็บ
fetchRates();