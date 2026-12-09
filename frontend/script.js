// давай боком
function toggleNav() {
    const nav = document.getElementById('Sidenav');
    const btn = document.querySelector('.Sidenav');
    const dash = document.getElementById('Dashboard');

    const isOpen = nav.classList.toggle('open');

    btn.classList.toggle('open', isOpen);
    dash.classList.toggle('open', isOpen);
}
// модалька
const modal = document.getElementsByClassName("modal")[0];
const openModal = () => { modal.style.display = "block"; };
const closeModal = () => { modal.style.display = "none"; };

//модалька но уже для создания записей брбрбрбр
const modalCreate = document.getElementsByClassName('modalCreate')[0];
const openModalCreate = () => { modalCreate.style.display = "block"; };
const closeModalCreate = () => { modalCreate.style.display = "none"; };

const calendarModal = document.getElementsByClassName('calendar-modal')[0];
const openCalendarModal = () => {calendarModal.style.display = "block"; };
const closeCalendarModal = () => {calendarModal.style.display = "none"; };

// ну это переход, понимаешь
const links = document.querySelectorAll(".nav-menu a");
const pages = document.querySelectorAll(".page");

links.forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault(); //не обновляет страницу, переключает блоки

        links.forEach(l => l.classList.remove("active"));
        pages.forEach(p => p.classList.remove("active"));

        link.classList.add("active");

        const id = link.dataset.page;
        document.getElementById(id).classList.add("active");
    });
});

// для стрелочки на дашборде
function myFunction() {
    var select = document.querySelector('.strlch select'); // уточняем селектор!
    var selectedValue = select.value;
    console.log(selectedValue);

    if (selectedValue === 'value5') {
        console.log('Открываем календарь');
        document.querySelector('.calendar-modal').style.display = 'block';
        return; 
    }
    filterRepairsByPeriod(selectedValue);
}



// статистика с поломками, не гоняйте пацаны вы матерям еще нужны
const months = [
    'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
    'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'
];

const chartEl = document.getElementById('chart');
const summaryEl = document.getElementById('summary');

function renderChart() {
    // 1. обнуляем счётчики
    const stats = new Array(12).fill(0);

    // 2. проходим по строкам таблицы ремонтов (пропускаем заголовок)
    const rows = document.querySelectorAll('#repairs .TC table tr');
    rows.forEach((row, idx) => {
        if (idx === 0) return;

        // дата в 4-й колонке (индекс 3): 18.11.2026
        const dateCell = row.children[3];
        if (!dateCell) return;

        const parts = dateCell.textContent.trim().split('.');
        if (parts.length < 3) return;

        const month = Number(parts[1]) - 1;   // 11 -> 10
        if (month >= 0 && month < 12) stats[month]++;
    });

    // 3. рисуем столбики
    chartEl.innerHTML = '';
    const maxVal = Math.max(...stats, 1);

    stats.forEach((val, idx) => {
        const col = document.createElement('div');
        col.className = 'col';

        const valueLabel = document.createElement('div');
        valueLabel.className = 'value';
        valueLabel.textContent = val;

        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = `${(val / maxVal) * 180}px`;

        const monthLabel = document.createElement('div');
        monthLabel.className = 'label';
        monthLabel.textContent = months[idx];

        col.append(valueLabel, bar, monthLabel);
        chartEl.appendChild(col);
    });

    const total = stats.reduce((sum, n) => sum + n, 0);
    summaryEl.textContent = `Всего ремонтов за год: ${total}`;
}

renderChart();

// вот тут для поиска, оставляем короче заголовки и прочее, ищем только по таблицам
const searchInput = document.querySelector('.search-input input');
searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();

    document.querySelectorAll(".TC table").forEach(table => {
        const rows = table.querySelectorAll("tr");
        const zapretValue = "Открыть";
        rows.forEach((row, idx) => {
            if (idx === 0) {
                return zapretValue;
                } else {
                if (idx === zapretValue) {
                }
            }
            const text = row.textContent.toLowerCase();
            row.style.display = !query || text.includes(query) ? "" : "none";

        });
    });
});

// загрузка фото в модальном окне создания записи короче пусть так будет пока что
document.getElementById('photoInput').onchange = function(event) {
    var reader = new FileReader();
    reader.onload = function() {
        var output = document.getElementById('preview');
        output.src = reader.result;
        output.style.display = 'block';
    };
    reader.readAsDataURL(event.target.files[0]);
};

// если не находит то пусть будет сообщение "ничего не нашлось" или чет такое хзхзхзхз
function ListFilterFunction() {
    var selectedValue = document.querySelector('select').value;
    console.log(selectedValue);
}

function applyFilters() {
    const brand = document.getElementById('filter-brand').value.toLowerCase();
    const category = document.getElementById('filter-category').value.toLowerCase();

    const rows = document.querySelectorAll('#vehicles-table tbody tr');

    rows.forEach(row => {
        const nameCell = row.children[1].textContent.toLowerCase().trim();
        const catCell = row.children[2].textContent.toLowerCase().trim();

        const matchBrand = !brand || nameCell.includes(brand);
        const matchCategory = !category || catCell === category;

        row.style.display = (matchBrand && matchCategory) ? '' : 'none';
    });
}

