// ── Init ──────────────────────────────────────────────────
const dogNameEl = document.getElementById('dog-name');
const dogBirthEl = document.getElementById('dog-birthday');
const calcBtn = document.getElementById('calc-btn');
const resultBox = document.getElementById('result-box');

const KEY_DOG_BIRTHDAY = 'DOG-BIRTHDAY';
const KEY_DOG_NAME = 'DOG-NAME';

// 第一次進來頁面時，先試著把舊資料拿出來
const CACHE_DOG_BIRTHDAY = localStorage.getItem(KEY_DOG_BIRTHDAY);
const CACHE_DOG_NAME = localStorage.getItem(KEY_DOG_NAME);

if (CACHE_DOG_NAME) {
  dogNameEl.value = CACHE_DOG_NAME;
}

if (CACHE_DOG_BIRTHDAY && CACHE_DOG_NAME) {
  dogBirthEl.value = CACHE_DOG_BIRTHDAY;

  const dogAge = calcDogAge(new Date(CACHE_DOG_BIRTHDAY));
  const humanAge = calcHumanAge(dogAge);

  showResult(CACHE_DOG_NAME, dogAge, humanAge);
}

// Restrict future dates
dogBirthEl.max = new Date().toISOString().split('T')[0];

// ── Helpers ───────────────────────────────────────────────
/**
 * Calculate dog's real age in years (decimal).
 * @param {Date} birth
 * @returns {number}
 */
function calcDogAge(birth) {
  const now = new Date();
  const diff = now - birth;                        // ms
  return diff / (1000 * 60 * 60 * 24 * 365.25);  // years (float)
}

/**
 * UC San Diego epigenetic clock formula (2020).
 * human_age = 16 * ln(dog_age) + 31
 * For dogs < 1 year, use puppy estimate: dog_age * 15
 * @param {number} dogAge - years (float)
 * @returns {number}
 */
function calcHumanAge(dogAge) {
  if (dogAge <= 0) return 0;
  if (dogAge < 1) return dogAge * 15;
  return 16 * Math.log(dogAge) + 31;
}

function fmt1(n) { return n.toFixed(1); }

// ── UI Helpers ────────────────────────────────────────────
function showError(msg) {
  resultBox.className = 'error visible';
  resultBox.innerHTML = `<span class="result-name">⚠️ 輸入錯誤</span>${msg}`;
}

function showResult(name, dogAge, humanAge) {
  const dogAgeStr = fmt1(dogAge);
  const humanAgeStr = fmt1(humanAge);

  resultBox.className = 'visible';
  resultBox.innerHTML = `
    <span class="result-name">🐾 ${name} 的結果</span>
    <div class="result-line">
      <span>🐕 狗狗年齡</span>
      <span class="result-val">${dogAgeStr} 歲</span>
    </div>
    <div class="result-line">
      <span>🧬 換算人類年齡</span>
      <span class="result-val">${humanAgeStr} 歲</span>
    </div>
    <p class="result-full-text">
      「${name} 現在大約 ${dogAgeStr} 歲狗年齡，換算人類年齡大約是 ${humanAgeStr} 歲」
    </p>
  `;
}

function saveDogData(dogBirthday, dogName) {
  localStorage.setItem(KEY_DOG_BIRTHDAY, dogBirthday);
  localStorage.setItem(KEY_DOG_NAME, dogName);
}

// ── Main Logic ────────────────────────────────────────────
calcBtn.addEventListener('click', () => {
  const name = dogNameEl.value.trim();
  const birth = dogBirthEl.value;

  if (!name) {
    showError('請輸入狗狗的姓名。');
    dogNameEl.focus();
    return;
  }

  if (!birth) {
    showError('請選擇狗狗的出生日期。');
    dogBirthEl.focus();
    return;
  }

  const birthDate = new Date(birth);
  const now = new Date();

  if (birthDate > now) {
    showError('出生日期不能是未來的日期。');
    return;
  }

  const dogAge = calcDogAge(birthDate);
  const humanAge = calcHumanAge(dogAge);

  showResult(name, dogAge, humanAge);

  saveDogData(birth, name);
});

// Allow pressing Enter on inputs to trigger calculation
[dogNameEl, dogBirthEl].forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter') calcBtn.click();
  });
});
