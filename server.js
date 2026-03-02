const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// ================== Вспомогательные функции ==================

// Функция для шифра Цезаря (только латиница)
function caesarCipher(text, shift, action) {
    const actualShift = action === 'decode' ? -shift : shift;
    return text.replace(/[a-z]/gi, (char) => {
        const code = char.charCodeAt(0);
        const isUpperCase = code >= 65 && code <= 90;
        const base = isUpperCase ? 65 : 97;
        // Нормализуем сдвиг в диапазон 0-25
        const shifted = ((code - base + actualShift) % 26 + 26) % 26;
        return String.fromCharCode(base + shifted);
    });
}

// Функция для генерации случайной строки
function randomString(length, charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') {
    let result = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        result += charset[randomIndex];
    }
    return result;
}

// ================== 1. Эхо-сервер ==================
app.get('/echo', (req, res) => {
    const { text } = req.query;
    if (text === undefined) return res.status(400).json({ error: 'Missing text parameter' });
    res.json({ text });
});

// ================== 2. Длина строки ==================
app.get('/length', (req, res) => {
    const { text } = req.query;
    if (text === undefined) return res.status(400).json({ error: 'Missing text parameter' });
    res.json({ length: text.length });
});

// ================== 3. Реверс строки ==================
app.get('/reverse', (req, res) => {
    const { text } = req.query;
    if (text === undefined) return res.status(400).json({ error: 'Missing text parameter' });
    const reversed = text.split('').reverse().join('');
    res.json({ reversed });
});

// ================== 4. Верхний и нижний регистр ==================
app.get('/case', (req, res) => {
    const { text, type } = req.query;
    if (text === undefined || type === undefined) {
        return res.status(400).json({ error: 'Missing text or type parameter' });
    }
    let result;
    if (type === 'upper') {
        result = text.toUpperCase();
    } else if (type === 'lower') {
        result = text.toLowerCase();
    } else {
        return res.status(400).json({ error: 'Type must be "upper" or "lower"' });
    }
    res.json({ result });
});

// ================== 5. Подсчёт символов ==================
app.get('/count-chars', (req, res) => {
    const { text, char } = req.query;
    if (text === undefined || char === undefined) {
        return res.status(400).json({ error: 'Missing text or char parameter' });
    }
    if (char.length !== 1) {
        return res.status(400).json({ error: 'Char must be a single character' });
    }
    let count = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === char) count++;
    }
    res.json({ count });
});

// ================== 6. Удаление пробелов ==================
app.post('/trim', (req, res) => {
    const { text } = req.body;
    if (text === undefined) return res.status(400).json({ error: 'Missing text in body' });
    res.json({ trimmed: text.trim() });
});

// ================== 7. Замена подстроки ==================
app.put('/replace', (req, res) => {
    const { text, search, replace } = req.body;
    if (text === undefined || search === undefined || replace === undefined) {
        return res.status(400).json({ error: 'Missing text, search or replace in body' });
    }
    // Заменяем все вхождения
    const result = text.split(search).join(replace);
    res.json({ result });
});

// ================== 8. Проверка палиндрома ==================
app.get('/palindrome', (req, res) => {
    const { text } = req.query;
    if (text === undefined) return res.status(400).json({ error: 'Missing text parameter' });
    // Убираем пробелы и приводим к нижнему регистру
    const cleaned = text.replace(/\s+/g, '').toLowerCase();
    const reversed = cleaned.split('').reverse().join('');
    const isPalindrome = cleaned === reversed;
    res.json({ isPalindrome });
});

// ================== 9. Разбиение на слова ==================
app.get('/words', (req, res) => {
    const { text } = req.query;
    if (text === undefined) return res.status(400).json({ error: 'Missing text parameter' });
    // Разбиваем по пробелам, отфильтровываем пустые строки
    const words = text.split(/\s+/).filter(word => word.length > 0);
    res.json({ words });
});

// ================== 10. Склейка строк ==================
app.post('/concat', (req, res) => {
    const { strings, separator = ' ' } = req.body;
    if (!Array.isArray(strings)) {
        return res.status(400).json({ error: 'strings must be an array' });
    }
    const result = strings.join(separator);
    res.json({ result });
});

// ================== 11. Шифр Цезаря ==================
app.get('/caesar', (req, res) => {
    let { text, shift, action } = req.query;
    if (text === undefined || shift === undefined || action === undefined) {
        return res.status(400).json({ error: 'Missing text, shift or action parameter' });
    }
    shift = parseInt(shift, 10);
    if (isNaN(shift)) return res.status(400).json({ error: 'Shift must be a number' });
    if (action !== 'encode' && action !== 'decode') {
        return res.status(400).json({ error: 'Action must be "encode" or "decode"' });
    }
    const result = caesarCipher(text, shift, action);
    res.json({ result });
});

// ================== 12. Статистика символов ==================
app.get('/char-stats', (req, res) => {
    const { text } = req.query;
    if (text === undefined) return res.status(400).json({ error: 'Missing text parameter' });
    const stats = {};
    const lowerText = text.toLowerCase();
    for (let char of lowerText) {
        stats[char] = (stats[char] || 0) + 1;
    }
    res.json({ stats });
});

// ================== 13. Валидация email ==================
app.get('/validate-email', (req, res) => {
    const { email } = req.query;
    if (email === undefined) return res.status(400).json({ error: 'Missing email parameter' });
    // Простое регулярное выражение для проверки email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isValid = emailRegex.test(email);
    res.json({ isValid });
});

// ================== 14. Генератор случайных строк ==================
app.get('/random-string', (req, res) => {
    let { length, charset } = req.query;
    if (length === undefined) return res.status(400).json({ error: 'Missing length parameter' });
    length = parseInt(length, 10);
    if (isNaN(length) || length <= 0) return res.status(400).json({ error: 'Length must be a positive number' });
    if (!charset) {
        charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    }
    const randomStringValue = randomString(length, charset);
    res.json({ randomString: randomStringValue });
});

// ================== 15. Поиск и замена с регулярными выражениями ==================
app.put('/regex-replace', (req, res) => {
    const { text, pattern, replacement } = req.body;
    if (text === undefined || pattern === undefined || replacement === undefined) {
        return res.status(400).json({ error: 'Missing text, pattern or replacement in body' });
    }
    try {
        const regex = new RegExp(pattern, 'g');
        const result = text.replace(regex, replacement);
        res.json({ result });
    } catch (e) {
        res.status(400).json({ error: 'Invalid regular expression pattern' });
    }
});

// ================== Запуск сервера ==================
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});