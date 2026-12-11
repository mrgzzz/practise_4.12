const API_URL = "http://127.0.0.1:8000/api";

// ==========================================
// 1. ИНИЦИАЛИЗАЦИЯ И НАВИГАЦИЯ
// ==========================================
function toggleNav() {
    const nav = document.getElementById('Sidenav');
    const btn = document.querySelector('.Sidenav');
    const dash = document.getElementById('Dashboard');

    const isOpen = nav.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    dash.classList.toggle('open', isOpen);
}

// Модальные окна (открытие/закрытие)
const modal = document.getElementsByClassName("modal")[0];
const openModal = () => { modal.style.display = "block"; };
const closeModal = () => { modal.style.display = "none"; };

const modalCreate = document.getElementsByClassName('modalCreate')[0];
const openModalCreate = () => { modalCreate.style.display = "block"; };
const closeModalCreate = () => { modalCreate.style.display = "none"; };

const calendarModal = document.getElementsByClassName('calendar-modal')[0];
const openCalendarModal = () => { calendarModal.style.display = "block"; };
const closeCalendarModal = () => { calendarModal.style.display = "none"; };

const modalCreateTrips = document.getElementsByClassName('modalCreateTrips')[0];
const openModalCreateTrips = () => { modalCreateTrips.style.display = "block"; };
const closeModalCreateTrips = () => { modalCreateTrips.style.display = "none"; };

const modalCreateRepair = document.getElementsByClassName('modalCreateRepair')[0];
const openModalCreateRepair = () => { modalCreateRepair.style.display = "block"; };
const closeModalCreateRepair = () => { modalCreateRepair.style.display = "none"; };

// Дата в кнопке календаря
const today = new Date();
const btnstr = document.getElementById('btnstrl');
if (btnstr) {
    btnstr.textContent = today.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit'
    });
}

// Переключение страниц (вкладок)
const links = document.querySelectorAll(".nav-menu a");
const pages = document.querySelectorAll(".page");

links.forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();
        links.forEach(l => l.classList.remove("active"));
        pages.forEach(p => p.classList.remove("active"));

        link.classList.add("active");
        const id = link.dataset.page;
        document.getElementById(id).classList.add("active");

        // При переключении вкладки обновляем данные
        if (id === 'dashboard') { loadDashboard(); loadVehicles(); }
        if (id === 'trips') { loadTrips(); }
        if (id === 'repairs') { loadRepairs(); }
        if (id === 'journal') { loadJournal(); }
    });
});

// ==========================================
// 2. ЗАГРУЗКА ДАННЫХ С БЭКЕНДА (GET)
// ==========================================

// --- Дашборд ---
async function loadDashboard() {
    try {
        const res = await fetch(`${API_URL}/dashboard`);
        const data = await res.json();
        
        const infoBlocks = document.querySelectorAll('.info .repair p');
        if (infoBlocks.length >= 3) {
            infoBlocks[0].textContent = data.trips_in_progress; // В рейсах
            infoBlocks[1].textContent = data.repairs_in_progress; // В ремонте
            infoBlocks[2].textContent = data.total_maintenance_cost.toLocaleString('ru-RU') + " ₽"; // Затрачено
        }
    } catch (e) { console.error("Ошибка загрузки дашборда:", e); }
}

// --- Транспортные средства (ТС) ---
async function loadVehicles() {
    try {
        const res = await fetch(`${API_URL}/vehicles`);
        const vehicles = await res.json();
        
        const tbody = document.querySelector("#vehicles-table tbody");
        tbody.innerHTML = "";

        vehicles.forEach(v => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${v.id}</td>
                <td>${v.brand} ${v.model}</td>
                <td>${v.category || "-"}</td>
                <td><button onclick="openModal()">Открыть</button></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) { console.error("Ошибка загрузки ТС:", e); }
}

// --- Рейсы ---
async function loadTrips() {
    try {
        const res = await fetch(`${API_URL}/trips`);
        const trips = await res.json();
        
        const tbody = document.querySelector("#trips-table tbody");
        if(!tbody) return;
        tbody.innerHTML = "";

        trips.forEach(t => {
            const tr = document.createElement("tr");
            const dateStr = new Date(t.start_date).toLocaleDateString('ru-RU');
            // Используем поля vehicle_name и driver_name с бэкенда
            tr.innerHTML = `
                <td>${t.id}</td>
                <td>${t.vehicle_name || 'Неизвестно'}</td>
                <td>${t.driver_name || 'Неизвестно'}</td>
                <td>${t.route}</td>
                <td>${dateStr}</td>
                <td>${t.status}</td>
                <td><button>Открыть</button></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) { console.error("Ошибка загрузки рейсов:", e); }
}

// --- Ремонты ---
async function loadRepairs() {
    try {
        const res = await fetch(`${API_URL}/repairs`);
        const repairs = await res.json();
        
        const tbody = document.querySelector("#repairs-table tbody");
        if(!tbody) return;
        tbody.innerHTML = "";

        repairs.forEach(r => {
            const tr = document.createElement("tr");
            const dateStr = new Date(r.repair_date).toLocaleDateString('ru-RU');
            tr.innerHTML = `
                <td>${r.id}</td>
                <td>${r.vehicle_name || 'Неизвестно'}</td>
                <td>${r.work_type}</td>
                <td>${dateStr}</td>
                <td>${Number(r.cost).toLocaleString('ru-RU')} ₽</td>
                <td>${r.status}</td>
                <td><button>Открыть</button></td>
            `;
            tbody.appendChild(tr);
        });

        renderChart();
    } catch (e) { console.error("Ошибка загрузки ремонтов:", e); }
}

// --- Журнал операций ---
async function loadJournal() {
    try {
        const res = await fetch(`${API_URL}/journal`);
        const logs = await res.json();
        
        const tbody = document.querySelector("#journal table tbody");
        if(!tbody) return;
        tbody.innerHTML = "";

        logs.forEach(log => {
            const tr = document.createElement("tr");
            const dateStr = new Date(log.created_at).toLocaleString('ru-RU');
            tr.innerHTML = `
                <td>${log.id}</td>
                <td>${dateStr}</td>
                <td>ТС #${log.vehicle_id || "-"}</td>
                <td>${log.operation}</td>
                <td>User #${log.user_id}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) { console.error("Ошибка загрузки журнала:", e); }
}

// ==========================================
// 3. ОТПРАВКА ДАННЫХ НА БЭКЕНД (POST)
// ==========================================

// Сохранение ТС
document.querySelector('.modalCreate-buttons button:first-child').onclick = async () => {
    const inputs = document.querySelectorAll('.modalCreate-text input');
    if (inputs[0].value && inputs[1].value) {
        try {
            await fetch(`${API_URL}/vehicles`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    brand: inputs[0].value,
                    model: inputs[1].value,
                    year: parseInt(inputs[2].value) || null,
                    color: inputs[3].value,
                    category: inputs[4].value,
                    status: inputs[5].value || "Свободен"
                })
            });
            closeModalCreate();
            loadVehicles(); 
            loadJournal(); // Обновляем журнал
        } catch (e) { console.error("Ошибка сохранения ТС:", e); }
    } else {
        alert("Введите хотя бы марку и модель");
    }
};

// Сохранение Рейса
async function saveTrip() {
    const vehicleId = document.getElementById('trip-vehicle').value;
    const driverId = document.getElementById('trip-driver').value;
    const route = document.getElementById('trip-route').value;
    const date = document.getElementById('trip-date').value;
    const status = document.getElementById('trip-status').value;

    if (!vehicleId || !driverId || !route || !date) {
        alert("Заполните все поля!");
        return;
    }

    try {
        await fetch(`${API_URL}/trips`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                vehicle_id: parseInt(vehicleId),
                driver_id: parseInt(driverId),
                route: route,
                start_date: date,
                status: status
            })
        });
        closeModalCreateTrips();
        loadTrips(); 
        loadJournal(); // Обновляем журнал
    } catch(e) { console.error("Ошибка сохранения рейса", e); }
}

// Сохранение Ремонта
async function saveRepair() {
    const vehicleId = document.getElementById('repair-vehicle').value;
    const workType = document.getElementById('repair-work').value;
    const date = document.getElementById('repair-date').value;
    const cost = document.getElementById('repair-cost').value;
    const status = document.getElementById('repair-status').value;

    if (!vehicleId || !workType || !date) {
        alert("Заполните обязательные поля!");
        return;
    }

    try {
        await fetch(`${API_URL}/repairs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                vehicle_id: parseInt(vehicleId),
                work_type: workType,
                repair_date: date,
                cost: parseFloat(cost) || 0,
                status: status
            })
        });
        closeModalCreateRepair();
        loadRepairs(); 
        loadJournal(); // Обновляем журнал
    } catch(e) { console.error("Ошибка сохранения ремонта", e); }
}

// ==========================================
// 4. ФИЛЬТРЫ И ПОИСК
// ==========================================

function applyFilters() {
    const brand = document.getElementById('filter-brand').value.toLowerCase();
    const category = document.getElementById('filter-category').value.toLowerCase();
    const rows = document.querySelectorAll('#vehicles-table tbody tr');

    rows.forEach(row => {
        const nameCell = row.children[1].textContent.toLowerCase();
        const catCell = row.children[2].textContent.toLowerCase();
        
        const matchBrand = !brand || nameCell.includes(brand);
        const matchCategory = !category || catCell === category;
        
        row.style.display = (matchBrand && matchCategory) ? '' : 'none';
    });
}

function applyTripsFilters() {
    const brand = document.getElementById('trips-filter-brand').value.trim().toLowerCase();
    const driver = document.getElementById('trips-filter-driver').value.trim().toLowerCase();
    const status = document.getElementById('trips-filter-status').value.trim().toLowerCase();
    const rows = document.querySelectorAll('#trips-table tbody tr');

    rows.forEach(row => {
        const nameCell = row.children[1].textContent.trim().toLowerCase();
        const driverCell = row.children[2].textContent.trim().toLowerCase();
        const statusCell = row.children[5].textContent.trim().toLowerCase();

        const matchBrand = !brand || nameCell.includes(brand);
        const matchDriver = !driver || driverCell.includes(driver);
        const matchStatus = !status || statusCell.includes(status);

        row.style.display = (matchBrand && matchDriver && matchStatus) ? '' : 'none';
    });
}

function applyRepairFilters() {
    const brand = document.getElementById('repair-filter-brand').value.trim().toLowerCase();
    const status = document.getElementById('repair-filter-status').value.trim().toLowerCase();
    const rows = document.querySelectorAll('#repairs-table tbody tr');

    rows.forEach(row => {
        const nameCell = row.children[1].textContent.trim().toLowerCase();
        const statusCell = row.children[5].textContent.trim().toLowerCase();

        const matchBrand = !brand || nameCell.includes(brand);
        const matchStatus = !status || statusCell.includes(status);

        row.style.display = (matchBrand && matchStatus) ? '' : 'none';
    });
}

// Поиск
const searchInput = document.querySelector('.search-input input');
searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    document.querySelectorAll(".TC table tbody").forEach(tbody => {
        const rows = tbody.querySelectorAll("tr");
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = !query || text.includes(query) ? "" : "none";
        });
    });
});

// ==========================================
// 5. ГРАФИК СТАТИСТИКИ
// ==========================================
const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const chartEl = document.getElementById('chart');
const summaryEl = document.getElementById('summary');

async function renderChart() {
    if (!chartEl) return;
    
    try {
        const res = await fetch(`${API_URL}/repairs/statistics/by-month`);
        const data = await res.json();
        
        chartEl.innerHTML = '';
        const maxVal = Math.max(...data.months, 1);

        data.months.forEach((val, idx) => {
            const col = document.createElement('div');
            col.className = 'col';
            
            col.innerHTML = `
                <div class="value">${val}</div>
                <div class="bar" style="height: ${(val / maxVal) * 180}px"></div>
                <div class="label">${months[idx]}</div>
            `;
            chartEl.appendChild(col);
        });

        if (summaryEl) {
            summaryEl.textContent = `Всего ремонтов за год: ${data.total}`;
        }
    } catch (e) { console.error("Ошибка графика:", e); }
}

// Загрузка фото в модалке создания
document.getElementById('photoInput').onchange = function(event) {
    var reader = new FileReader();
    reader.onload = function() {
        var output = document.getElementById('preview');
        output.src = reader.result;
        output.style.display = 'block';
    };
    if (event.target.files[0]) {
        reader.readAsDataURL(event.target.files[0]);
    }
};

// ==========================================
// 6. ПЕРВИЧНАЯ ЗАГРУЗКА ПРИ СТАРТЕ САЙТА
// ==========================================
window.onload = () => {
    loadDashboard();
    loadVehicles();
    loadTrips();
    loadRepairs();
    loadJournal();
};