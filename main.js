const CONFIG = {
    N8N_CHATBOT_URL: 'https://n8n-n8n.npfusf.easypanel.host/webhook/chatbot-hub',
    N8N_FORMS_URL: 'https://n8n-n8n.npfusf.easypanel.host/webhook/hub-forms',
    N8N_SALDO_URL: 'https://n8n-n8n.npfusf.easypanel.host/webhook/saldo-cajero',
    rooms: {
        atico: {
            name: 'Ático Naujarás',
            desc: 'Ático exclusivo en 4ª planta (acceso solo por ascensor) con piscina privada de agua caliente en invierno (y temperatura regulada en verano) y jacuzzi XXL en terraza. Ideal para escapadas y celebraciones románticas en pareja.',
            availability: 'Disponibilidad alta entre semana',
            bookingUrl: 'https://bookingjlfinal.vercel.app/?room=atico',
            media: 'images/Atico_1.jpg'
        },
        habitacion: {
            name: 'Habitación Naujarás',
            desc: 'Nuestra opción íntima más económica para 2 personas. Jacuzzi XXL, ambiente relajante, climatización frío-calor y total privacidad.',
            availability: 'Disponible la mayoría de fechas',
            bookingUrl: 'https://bookingjlfinal.vercel.app/?room=habitacion',
            media: 'images/Habitacion_1.jpg'
        },
        estudio: {
            name: 'Estudio Naujarás',
            desc: 'Espacio amplio y acogedor para 2 personas con jacuzzi XXL, sofá chaise longue, diseño moderno y climatización frío-calor.',
            availability: 'Suele agotarse los fines de semana',
            bookingUrl: 'https://bookingjlfinal.vercel.app/?room=estudio',
            media: 'images/Estudio_1.jpg'
        }
    },
    FAQ: [
        { question: '¿Cómo funciona la fianza?', answer: 'Se entrega en efectivo a la llegada (50 €) y se devuelve a la salida tras revisar la estancia.' },
        { question: '¿Puedo llevar invitados?', answer: 'No, la capacidad máxima es de 2 personas (salvo extras en Ático día hasta 4 personas con suplemento).' },
        { question: '¿Hay parking?', answer: 'No hay parking privado, se aparca por las calles de alrededor. El parking público más cercano está a unos 12–15 minutos andando.' },
        { question: '¿Se puede fumar?', answer: 'No, está prohibido fumar en todas las instalaciones interiores.' }
    ]
};

let currentScreen = 'screen-home';
const history = ['screen-home'];

// --- NAVIGATION ---
function goTo(screenId, params = {}) {
    const current = document.querySelector('.screen.active');
    const next = document.getElementById(screenId);

    if (current) current.classList.remove('active');
    next.classList.add('active');

    currentScreen = screenId;
    history.push(screenId);
    window.scrollTo(0, 0);

    if (screenId === 'screen-info') renderFaqs();
    if (screenId === 'screen-availability') updateAvailInfo('atico');
    if (screenId === 'screen-media') selectMediaRoom('atico', document.querySelector('#media-room-tabs .room-tab'));
}

function goBack() {
    if (history.length > 1) {
        history.pop();
        const prev = history[history.length - 1];
        const current = document.querySelector('.screen.active');
        const next = document.getElementById(prev);

        current.classList.remove('active');
        next.classList.add('active');
        currentScreen = prev;
    }
}

// --- INFO / FAQ ---
function renderFaqs() {
    const grid = document.getElementById('faq-grid');
    grid.innerHTML = CONFIG.FAQ.map(item => `
        <div class="faq-card" onclick="askChatbot('${item.question.replace(/'/g, "\\'")}')"">
            <h4>${item.question}</h4>
            <span class="faq-action">Consultar al asistente →</span>
        </div>
    `).join('');
}

// --- AVAILABILITY (Custom Calendar) ---
const ROOM_SCHEDULES = {
    atico: {
        slots: [
            { name: 'Día', hours: '13:00 – 20:00', icon: '☀️', startH: 13, startM: 0, endH: 20, endM: 0, overnight: false },
            { name: 'Noche', hours: '22:00 – 11:00', icon: '🌙', startH: 22, startM: 0, endH: 11, endM: 0, overnight: true }
        ],
        displaySlots: [
            { name: 'Día', hours: '13:00 – 20:00', icon: '☀️' },
            { name: 'Noche', hours: '22:00 – 11:00', icon: '🌙' },
            { name: 'Día Entero (mañana)', hours: '13:00 – 11:00', icon: '🌅' },
            { name: 'Día Entero (noche)', hours: '22:00 – 20:00', icon: '🌆' }
        ]
    },
    estudio: {
        slots: [
            { name: 'Día', hours: '11:30 – 18:30', icon: '☀️', startH: 11, startM: 30, endH: 18, endM: 30, overnight: false },
            { name: 'Noche', hours: '20:00 – 10:00', icon: '🌙', startH: 20, startM: 0, endH: 10, endM: 0, overnight: true }
        ],
        displaySlots: [
            { name: 'Día', hours: '11:30 – 18:30', icon: '☀️' },
            { name: 'Noche', hours: '20:00 – 10:00', icon: '🌙' },
            { name: 'Día Entero (mañana)', hours: '11:30 – 10:00', icon: '🌅' },
            { name: 'Día Entero (noche)', hours: '20:00 – 18:30', icon: '🌆' }
        ]
    },
    habitacion: {
        slots: [
            { name: 'Día', hours: '13:30 – 19:30', icon: '☀️', startH: 13, startM: 30, endH: 19, endM: 30, overnight: false },
            { name: 'Noche', hours: '21:00 – 12:00', icon: '🌙', startH: 21, startM: 0, endH: 12, endM: 0, overnight: true }
        ],
        displaySlots: [
            { name: 'Día', hours: '13:30 – 19:30', icon: '☀️' },
            { name: 'Noche', hours: '21:00 – 12:00', icon: '🌙' },
            { name: 'Día Entero (mañana)', hours: '13:30 – 12:00', icon: '🌅' },
            { name: 'Día Entero (noche)', hours: '21:00 – 19:30', icon: '🌆' }
        ]
    }
};

let calState = { room: 'atico', year: 2026, month: 2, busy: [] }; // month is 0-indexed

function selectAvailRoom(roomKey, btn) {
    document.querySelectorAll('#avail-room-tabs .room-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    updateAvailInfo(roomKey);
}

function updateAvailInfo(roomKey) {
    const now = new Date();
    calState.room = roomKey;
    calState.year = now.getFullYear();
    calState.month = now.getMonth();
    calState.busy = [];
    selectedDateStr = null;
    selectedSlotName = null;
    loadAndRenderCalendar();
}

function proceedToBookingSlot() {
    if (!selectedDateStr || !selectedSlotName) {
        redirectToBooking(calState.room);
        return;
    }
    const slotCode = selectedSlotName.toLowerCase().replace(/ /g, '_').replace(/\(|\)/g, '');
    let finalCode = 'dia';
    if (slotCode.includes('noche') && !slotCode.includes('entero')) finalCode = 'noche';
    if (slotCode.includes('entero') && slotCode.includes('ma')) finalCode = 'dia_entero_manana';
    if (slotCode.includes('entero') && slotCode.includes('no')) finalCode = 'dia_entero_noche';

    const url = `${CONFIG.rooms[calState.room].bookingUrl}&date=${selectedDateStr}&slot=${finalCode}`;
    window.location.href = url;
}

async function loadAndRenderCalendar() {
    const room = CONFIG.rooms[calState.room];
    const schedule = ROOM_SCHEDULES[calState.room];
    const info = document.getElementById('avail-room-info');

    const slotsHtml = schedule.displaySlots.map(slot => `
        <div class="time-slot-card">
            <span class="slot-icon">${slot.icon}</span>
            <div class="slot-info">
                <span class="slot-name">${slot.name}</span>
                <span class="slot-hours">${slot.hours}</span>
            </div>
        </div>
    `).join('');

    info.innerHTML = `
        <div class="room-detail-header">
            <h3>${room.name}</h3>
        </div>
        <div class="time-slots-grid">
            <p class="slots-title">Tramos horarios</p>
            ${slotsHtml}
        </div>
        <div class="custom-cal">
            <div class="cal-nav">
                <button class="cal-nav-btn" onclick="changeCalMonth(-1)">‹</button>
                <span class="cal-month-label" id="cal-month-label"></span>
                <button class="cal-nav-btn" onclick="changeCalMonth(1)">›</button>
            </div>
            <div class="cal-header-row">
                <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
            </div>
            <div class="cal-grid" id="cal-grid">
                <div class="cal-loading">Cargando disponibilidad...</div>
            </div>
            <p style="text-align:center; font-size:0.85rem; color:var(--text-muted); margin-top:12px; font-style:italic;">
                👇 Toca un día en el calendario para ver los tramos libres y reservar
            </p>
        </div>
        <div class="day-detail-panel" id="day-detail" style="display:none;"></div>
        <div class="avail-status">
            <span class="pulse"></span>
            ${room.availability}
        </div>
    `;
    // We don't overwrite the onclick here anymore, we define a global function
    // document.getElementById('avail-cta').onclick = ... is handled by goToBookingWithRoom()

    // Fetch busy blocks
    await fetchAndRenderMonth();
}

function changeCalMonth(delta) {
    calState.month += delta;
    if (calState.month > 11) { calState.month = 0; calState.year++; }
    if (calState.month < 0) { calState.month = 11; calState.year--; }
    document.getElementById('day-detail').style.display = 'none';
    selectedDateStr = null;
    selectedSlotName = null;
    fetchAndRenderMonth();
}

async function fetchAndRenderMonth() {
    const grid = document.getElementById('cal-grid');
    const label = document.getElementById('cal-month-label');
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    label.textContent = monthNames[calState.month] + ' ' + calState.year;
    grid.innerHTML = '<div class="cal-loading">Cargando...</div>';

    const dateFrom = `${calState.year}-${String(calState.month + 1).padStart(2, '0')}-01`;
    // Solución bug fin de mes: pedimos eventos hasta el día 2 del mes siguiente
    const nextMonthDate = new Date(calState.year, calState.month + 1, 2);
    const dateTo = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, '0')}-02`;

    try {
        const payload = {
            action: 'check_availability',
            room_id: calState.room,
            room_name: calState.room === 'atico' ? 'Ático' : (calState.room === 'estudio' ? 'Estudio' : 'Habitación'),
            date_start: `${dateFrom}T00:00:00Z`,
            date_end: `${dateTo}T23:59:59Z`
        };
        const resp = await fetch('https://n8n-n8n.npfusf.easypanel.host/webhook/b4920b99-1724-4169-8630-50b4b795911d', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(20000) 
        });
        
        let data = await resp.json();
        
        // --- NORMALIZACIÓN BLINDADA DE EVENTOS ---
        // 1. Agrupar todo lo que nos llegue (objeto único, array, o envuelto en '.busy') en un único array
        let rawEvents = [];
        if (Array.isArray(data)) rawEvents = data;
        else if (data && data.busy && Array.isArray(data.busy)) rawEvents = data.busy;
        else if (data && typeof data === 'object') rawEvents = [data]; // Si n8n cortó la respuesta y mandó 1 solo evento

        // 2. Extraer datos limpios venga 'start' o venga 'inicio' (en español)
        calState.busy = rawEvents.map(e => e.json ? e.json : e).map(e => {
            const start = e.start ? (e.start.dateTime || e.start.date) : (e.inicio ? (e.inicio['fecha y hora'] || e.inicio.fecha || e.inicio.date || e.inicio.dateTime) : null);
            const end = e.end ? (e.end.dateTime || e.end.date) : (e.fin ? (e.fin['fecha y hora'] || e.fin.fecha || e.fin.date || e.fin.dateTime) : null);
            // Fallback directo por si 'start' y 'end' son strings (por ejemplo { start: "2026-03-20T...", end: "..." })
            return { 
                start: start || (typeof e.start === 'string' ? e.start : null), 
                end: end || (typeof e.end === 'string' ? e.end : null) 
            };
        }).filter(e => e.start && e.end);
        
        console.log("Eventos bloqueados reconocidos por el calendario:", calState.busy);
    } catch (e) {
        console.error('API no disponible. Evitando reservas dobles:', e);
        grid.innerHTML = '<div class="cal-loading" style="color:#d32f2f; font-weight:bold; padding: 20px;">⚠️ Error de conexión con el sistema de reservas. Por favor, inténtelo de nuevo más tarde.</div>';
        return; // Detenemos la ejecución para que no se pinte ningún día como libre.
    }

    renderMonthGrid();
}

function renderMonthGrid() {
    const grid = document.getElementById('cal-grid');
    const year = calState.year, month = calState.month;
    const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
    const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Monday=0
    const totalDays = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let html = '';
    // Empty cells before 1st
    for (let i = 0; i < startOffset; i++) {
        html += '<div class="cal-day empty"></div>';
    }

    for (let d = 1; d <= totalDays; d++) {
        const date = new Date(year, month, d);
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isPast = date < today;
        const isToday = date.getTime() === today.getTime();

        if (isPast && !isToday) {
            html += `<div class="cal-day past"><span>${d}</span></div>`;
            continue;
        }

        const status = getDayStatus(dateStr);
        const statusClass = status === 'free' ? 'free' : status === 'partial' ? 'partial' : 'full';
        html += `<div class="cal-day ${statusClass}${isToday ? ' today' : ''}" onclick="showDaySlots('${dateStr}')">
            <span>${d}</span>
            <div class="status-dot"></div>
        </div>`;
    }

    grid.innerHTML = html;
}

function getDayStatus(dateStr) {
    const slots = ROOM_SCHEDULES[calState.room].slots;
    const diaFree = isSlotFree(dateStr, slots[0]); // Día
    const nocheFree = isSlotFree(dateStr, slots[1]); // Noche

    if (diaFree && nocheFree) return 'free';
    if (!diaFree && !nocheFree) return 'full';
    return 'partial';
}

function isSlotFree(dateStr, slot) {
    const [y, m, d] = dateStr.split('-').map(Number);
    let slotStart, slotEnd;

    if (slot.overnight) {
        slotStart = new Date(y, m - 1, d, slot.startH, slot.startM);
        slotEnd = new Date(y, m - 1, d + 1, slot.endH, slot.endM);
    } else {
        slotStart = new Date(y, m - 1, d, slot.startH, slot.startM);
        slotEnd = new Date(y, m - 1, d, slot.endH, slot.endM);
    }

    for (const b of calState.busy) {
        const bStart = new Date(b.start);
        const bEnd = new Date(b.end);
        // Overlap check: events overlap if one starts before the other ends
        if (bStart < slotEnd && bEnd > slotStart) return false;
    }
    return true;
}

let selectedDateStr = null;
let selectedSlotName = null;

async function showDaySlots(dateStr) {
    selectedDateStr = dateStr;
    selectedSlotName = null;
    const panel = document.getElementById('day-detail');
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const monthNames = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    panel.style.display = 'block';
    panel.innerHTML = `<div class="day-detail-header">
        <span>${dayNames[date.getDay()]} ${d} de ${monthNames[m - 1]}</span>
        <button class="day-detail-close" onclick="document.getElementById('day-detail').style.display='none'">✕</button>
    </div>
    <div style="padding: 20px; text-align: center;">Cargando tramos y precios exactos...</div>`;
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const slots = ROOM_SCHEDULES[calState.room].slots;
    const diaFree = isSlotFree(dateStr, slots[0]);
    const nocheFree = isSlotFree(dateStr, slots[1]);
    const enteroMananaFree = diaFree && nocheFree;
    const nextDateStr = formatDate(new Date(y, m - 1, d + 1));
    const nextDiaFree = isSlotFree(nextDateStr, slots[0]);
    const enteroNocheFree = nocheFree && nextDiaFree;

    const allSlots = [
        { ...ROOM_SCHEDULES[calState.room].displaySlots[0], free: diaFree, key: 'dia' },
        { ...ROOM_SCHEDULES[calState.room].displaySlots[1], free: nocheFree, key: 'noche' },
        { ...ROOM_SCHEDULES[calState.room].displaySlots[2], free: enteroMananaFree, key: 'dia_entero_manana' },
        { ...ROOM_SCHEDULES[calState.room].displaySlots[3], free: enteroNocheFree, key: 'dia_entero_noche' }
    ];

    // Cargar Precios en tiempo real del Excel
    let prices = null;
    try {
        const payloadPrices = {
            action: 'get_prices',
            room_id: calState.room,
            room_name: calState.room === 'atico' ? 'Ático' : (calState.room === 'estudio' ? 'Estudio' : 'Habitación'),
            date: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`
        };
        const respP = await fetch('https://n8n-n8n.npfusf.easypanel.host/webhook/854bd8ed-d900-4b55-a210-a08dac674651', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payloadPrices),
            signal: AbortSignal.timeout(20000)
        });
        const dataP = await respP.json();
        if (Array.isArray(dataP) && dataP.length > 0) {
            prices = dataP[0];
        } else if (dataP && typeof dataP === 'object' && !Array.isArray(dataP)) {
            prices = dataP;
        }
    } catch (e) {
        console.warn("No se pudieron cargar precios", e);
    }

    panel.innerHTML = `
        <div class="day-detail-header">
            <span>${dayNames[date.getDay()]} ${d} de ${monthNames[m - 1]}</span>
            <button class="day-detail-close" onclick="document.getElementById('day-detail').style.display='none'">✕</button>
        </div>
        ${allSlots.map(s => {
            let priceText = '';
            if (s.free && prices && prices[s.key]) {
                const pVal = String(prices[s.key]).replace(/€/g, '').trim();
                priceText = ` <span style="color:#00BFFF; font-size:1.15em; font-weight:bold;">${pVal}€</span>`;
            }
            return `
            <div class="slot-row ${s.free ? 'free selectable-slot' : 'reserved'}" ${s.free ? `onclick="selectAvailSlot(this, '${s.name}')"` : ''}>
                <span class="slot-row-icon">${s.icon}</span>
                <div class="slot-row-info">
                    <span class="slot-row-name">${s.name}</span>
                    <span class="slot-row-hours">${s.hours}</span>
                </div>
                <span class="slot-row-status">${s.free ? '✅ LIBRE' + priceText : '❌ RESERVADO'}</span>
            </div>
            `;
        }).join('')}
        ${allSlots.some(s => s.free) ? '<button id="btn-reserve-slot" class="cta-btn" style="margin-top:12px; opacity:0.5; pointer-events:none;" onclick="proceedToBookingSlot()">Elige un tramo arriba ↑</button>' : '<p class="day-full-msg">Todos los tramos están reservados para este día.</p>'}
    `;
}

function selectAvailSlot(el, slotName) {
    document.querySelectorAll('.selectable-slot').forEach(n => n.classList.remove('selected-slot'));
    el.classList.add('selected-slot');
    selectedSlotName = slotName;

    const btn = document.getElementById('btn-reserve-slot');
    if (btn) {
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.textContent = 'Reservar este tramo →';
    }
}

function proceedToBookingSlot() {
    if (!selectedDateStr || !selectedSlotName) {
        redirectToBooking(calState.room);
        return;
    }
    redirectToBooking(calState.room, selectedDateStr, selectedSlotName);
}

function goToBookingWithRoom() {
    if (selectedDateStr && selectedSlotName) {
        proceedToBookingSlot();
    } else {
        redirectToBooking(calState.room);
    }
}

function formatDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// --- RATES SCREEN LOGIC ---
const FALLBACK_RATES = {
    vigencia: "30 de mayo",
    atico: [
        { group: "Jornada de día (13h-20h)", items: [{ desc: "Lunes a Viernes (excepto festivos)", price: "89 €" }, { desc: "Sábados o Domingos (y festivos)", price: "119 €" }] },
        { group: "Jornada de noche (22h-11h)", items: [{ desc: "Domingo a Jueves (excepto vísperas)", price: "149 €" }, { desc: "Viernes o Sábados (y vísperas)", price: "229 €" }] },
        { group: "Día entero mañana (13h-11h)", items: [{ desc: "Lunes a Jueves", price: "229 €" }, { desc: "Viernes (excepto festivos)", price: "299 €" }, { desc: "Sábados", price: "329 €" }, { desc: "Domingos (y festivos)", price: "249 €" }] },
        { group: "Día entero noche (22h-20h)", items: [{ desc: "Domingo a Jueves", price: "229 €" }, { desc: "Viernes a Sábado", price: "329 €" }, { desc: "Sábado a Domingo", price: "329 €" }] }
    ],
    habitacion: [
        { group: "Jornada de día (13,30h-19,30h)", items: [{ desc: "Lunes a Viernes (excepto festivos)", price: "39 €" }, { desc: "Sábados o Domingos (y festivos)", price: "49 €" }] },
        { group: "Jornada de noche (21h-12h)", items: [{ desc: "Domingo a Jueves (excepto vísperas)", price: "65 €" }, { desc: "Viernes o Sábados (y vísperas)", price: "109 €" }] },
        { group: "Día entero mañana (13,30h-12h)", items: [{ desc: "Lunes a Jueves", price: "99 €" }, { desc: "Viernes (excepto festivos)", price: "139 €" }, { desc: "Sábados", price: "149 €" }, { desc: "Domingos (y festivos)", price: "109 €" }] },
        { group: "Día entero noche (21h-19,30h)", items: [{ desc: "Domingo a Jueves", price: "99 €" }, { desc: "Viernes a Sábado", price: "149 €" }, { desc: "Sábado a Domingo", price: "149 €" }] }
    ],
    estudio: [
        { group: "Jornada de día (12h-18.30h)", items: [{ desc: "Lunes a Viernes (excepto festivos)", price: "45 €" }, { desc: "Sábados o Domingos (y festivos)", price: "59 €" }] },
        { group: "Jornada de noche (20h-10h)", items: [{ desc: "Domingo a Jueves (excepto vísperas)", price: "75 €" }, { desc: "Viernes o Sábados (y vísperas)", price: "139 €" }] },
        { group: "Día entero mañana (12h-10h)", items: [{ desc: "Lunes a Jueves", price: "109 €" }, { desc: "Viernes (excepto festivos)", price: "169 €" }, { desc: "Sábados", price: "189 €" }, { desc: "Domingos (y festivos)", price: "129 €" }] },
        { group: "Día entero noche (20h-18.30h)", items: [{ desc: "Domingo a Jueves", price: "109 €" }, { desc: "Viernes a Sábado", price: "189 €" }, { desc: "Sábado a Domingo", price: "189 €" }] }
    ]
};

let currentRatesData = FALLBACK_RATES;
let ratesLoaded = false;

async function loadRates() {
    if (ratesLoaded) return;
    try {
        const resp = await fetch('https://n8n-n8n.npfusf.easypanel.host/webhook/tarifas-web');
        const data = await resp.json();
        if (data && data.atico) {
            currentRatesData = data;
        }
    } catch (e) {
        console.warn("No se pudo cargar precios actualizados desde Excel, usando base.", e);
    }
    ratesLoaded = true;
}

function selectRatesRoom(roomKey, btn) {
    document.querySelectorAll('#rates-room-tabs .room-tab').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
    renderRates(roomKey);
}

async function renderRates(roomKey) {
    const container = document.getElementById('rates-content-container');
    if (!ratesLoaded) {
        container.innerHTML = '<div class="cal-loading" style="text-align:center; padding: 20px;">Cargando tarifas...</div>';
        await loadRates();
    }
    
    document.getElementById('rate-vigencia').textContent = currentRatesData.vigencia || "30 de mayo";
    const data = currentRatesData[roomKey] || FALLBACK_RATES[roomKey];
    
    let html = '';
    data.forEach(group => {
        html += `<div style="background:var(--surface2); border:1px solid var(--border); border-radius:8px; margin-bottom:15px; overflow:hidden;">
            <div style="background:var(--primary); color:#fff; font-weight:bold; padding:10px 15px; font-size:1rem;">
                ${group.group}
            </div>
            <div style="padding:10px;">
        `;
        group.items.forEach(item => {
            html += `
                <div style="display:flex; justify-content:space-between; padding:8px 5px; border-bottom:1px solid var(--border);">
                    <span style="color:var(--text-muted); font-size:0.9rem; flex:1; padding-right:10px;">${item.desc}</span>
                    <strong style="color:var(--text); font-size:1rem; white-space:nowrap;">${item.price}</strong>
                </div>
            `;
        });
        html += `</div></div>`;
    });
    
    container.innerHTML = html;
}

// Interceptar goTo para que cargue tarifas si abre la pantalla
const originalGoTo = window.goTo || goTo;
window.goTo = function(screenId, params) {
    originalGoTo(screenId, params);
    if (screenId === 'screen-rates') {
        const activeTab = document.querySelector('#rates-room-tabs .room-tab.active');
        const text = activeTab.textContent.toLowerCase();
        const roomKey = text.includes('tico') ? 'atico' : (text.includes('estudio') ? 'estudio' : 'habitacion');
        renderRates(roomKey);
    }
};

// --- MEDIA / GALLERY (Imágenes optimizadas en JPEG ligero para carga rápida en móvil) ---
const GALLERY = {
    atico: [
        { type: '3d-tour', src: 'https://my.matterport.com/show/?m=jMSbKFEtoSa' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/atico1.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/atico2.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/atico3.mp4' },
        { type: 'image', src: 'images/Atico_1.jpg', alt: 'Ático Naujarás Sevilla con piscina privada climatizada' },
        { type: 'image', src: 'images/Atico_2.jpg', alt: 'Jacuzzi XXL en el Ático Naujarás Sevilla' },
        { type: 'image', src: 'images/Atico_3.jpg', alt: 'Interior del Ático Naujarás Sevilla' }
    ],
    estudio: [
        { type: '3d-tour', src: 'https://my.matterport.com/show/?m=tTPuVY8puvu&ss=11&sr=-1.09,1.38' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/estudio1.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/estudio2.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/estudio3.mp4' },
        { type: 'image', src: 'images/Estudio_1.jpg', alt: 'Estudio con jacuzzi XXL Naujarás Sevilla' },
        { type: 'image', src: 'images/Estudio_2.jpg', alt: 'Zona de descanso del Estudio Naujarás Sevilla' },
        { type: 'image', src: 'images/Estudio_3.jpg', alt: 'Detalle del Estudio con jacuzzi XXL en Sevilla' }
    ],
    habitacion: [
        { type: '3d-tour', src: 'https://my.matterport.com/show/?m=tTPuVY8puvu&ss=25&sr=-2.88,-.49' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/habitacion1.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/habitacion2.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/habitacion3.mp4' },
        { type: 'local-video', src: 'https://bookingjlfinal.vercel.app/videos/habitacion4.mp4' },
        { type: 'image', src: 'images/Habitacion_1.jpg', alt: 'Habitación con jacuzzi XXL Naujarás Sevilla' },
        { type: 'image', src: 'images/Habitacion_2.jpg', alt: 'Detalle de la Habitación romántica Naujarás Sevilla' }
    ]
};

function selectMediaRoom(roomKey, btn) {
    document.querySelectorAll('#media-room-tabs .room-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderGallery(roomKey);
}

function renderGallery(roomKey) {
    const grid = document.getElementById('gallery-grid');
    const items = GALLERY[roomKey] || [];

    grid.innerHTML = items.map(item => {
        if (item.type === '3d-tour') {
            return `
                <div class="gallery-item video-item full-width" style="aspect-ratio: 16/9; grid-column: span 2;">
                    <iframe src="${item.src}" frameborder="0" allowfullscreen style="width:100%; height:100%; border-radius:12px;"></iframe>
                </div>
            `;
        }
        if (item.type === 'local-video') {
            return `
                <div class="gallery-item video-item short-video" style="aspect-ratio: 9/16; position: relative; cursor: pointer;" onclick="openVideo('${item.src}')">
                    <video src="${item.src}" preload="metadata" style="width:100%; height:100%; border-radius:12px; object-fit: cover; pointer-events: none;"></video>
                    <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,0,0,0.6); border-radius: 50%; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; font-size: 24px; color: white;">
                        ▶
                    </div>
                </div>
            `;
        }
        if (item.type === 'video') {
            const ratio = item.isShort ? '9/16' : '16/9';
            const span = item.isShort ? '' : 'style="grid-column: span 2;"';
            return `
                <div class="gallery-item video-item ${item.isShort ? 'short-video' : 'full-width'}" ${span} style="aspect-ratio: ${ratio};">
                    <iframe src="https://www.youtube.com/embed/${item.id}?rel=0&modestbranding=1" frameborder="0" allowfullscreen style="width:100%; height:100%; border-radius:12px;"></iframe>
                </div>
            `;
        }
        // Fallback seguro a la versión PNG original si el JPG aún no estuviera subido
        const pngFallback = item.src.replace(/\.jpg$/i, '.png');
        const altText = item.alt || 'Naujarás Sevilla - Estancias con jacuzzi XXL';
        return `
            <div class="gallery-item" onclick="openImage(this.querySelector('img').src)">
                <img src="${item.src}" alt="${altText}" loading="lazy" decoding="async" onerror="if(!this.dataset.tried){this.dataset.tried='true'; this.src='${pngFallback}';} else {this.src='https://via.placeholder.com/400x300?text=Naujaras';}">
            </div>
        `;
    }).join('');
}

function openImage(src) {
    const modal = document.getElementById('image-modal');
    const img = document.getElementById('image-modal-img');
    const vid = document.getElementById('video-modal-vid');
    
    if (vid) {
        vid.style.display = 'none';
        vid.pause();
    }
    img.src = src;
    img.style.display = 'block';
    modal.classList.add('active');
}

function openVideo(src) {
    const modal = document.getElementById('image-modal');
    const img = document.getElementById('image-modal-img');
    const vid = document.getElementById('video-modal-vid');
    
    if (img) img.style.display = 'none';
    if (vid) {
        vid.src = src;
        vid.style.display = 'block';
        vid.play().catch(e => console.log('Autoplay prevented', e));
    }
    modal.classList.add('active');
}

function closeImage(event) {
    // Si se pasa event y no se ha hecho clic en el fondo o en el botón cerrar, no cerrar.
    if (event && event.target.tagName === 'VIDEO' || event && event.target.tagName === 'IMG') {
        return;
    }
    const modal = document.getElementById('image-modal');
    const vid = document.getElementById('video-modal-vid');
    if (vid) vid.pause();
    modal.classList.remove('active');
}

// --- BOOKING ---
function redirectToBooking(roomKey, date = null, slot = null) {
    const baseUrl = "https://bookingjlfinal.vercel.app/";
    let url = roomKey ? `${baseUrl}?room=${roomKey}` : baseUrl;
    if (date) url += `&date=${date}`;
    if (slot) url += `&slot=${encodeURIComponent(slot)}`;
    window.location.href = url;
}

// --- FORM HANDLING ---
async function handleFormSubmit(event, type) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    data.type = type; // 'postpone', 'delay', 'help'

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
        const response = await fetch(CONFIG.N8N_FORMS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            alert('¡Gracias! Tu solicitud ha sido enviada correctamente. Juan se pondrá en contacto contigo pronto.');
            form.reset();
            goBack();
        } else {
            throw new Error('Error en la respuesta del servidor');
        }
    } catch (err) {
        console.error('Error al enviar formulario:', err);
        alert('Lo sentimos, ha ocurrido un error al enviar el formulario. Por favor, inténtalo de nuevo o contacta por email.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

// --- NATIVE CHATBOT (n8n) ---
let chatMessages = [];
const sessionId = 'hub_' + Math.random().toString(36).substr(2, 9);

function openChat() {
    document.getElementById('chat-modal').classList.add('active');
    if (chatMessages.length === 0) {
        addMessage('bot', '¡Hola! 👋 Soy el asistente virtual de Inteligencia Artificial (IA) de Naujarás. ¿En qué puedo ayudarte hoy?');
        chatMessages.push({ sender: 'bot', text: 'init' });
    }
}

function closeChat() {
    document.getElementById('chat-modal').classList.remove('active');
}

function askChatbot(text) {
    openChat();
    sendMessage(text);
}

async function sendMessage(text = null) {
    const input = document.getElementById('chat-input');
    const msg = text || input.value.trim();
    if (!msg) return;

    if (!text) input.value = '';
    addMessage('user', msg);

    // Small delay to ensure the user message renders before the typing indicator
    await new Promise(resolve => setTimeout(resolve, 50));

    // Show animated typing indicator
    const typingId = addMessage('bot', '⏳ Consultando...', true);

    // Animated ellipsis while waiting
    let dots = 0;
    const loadingInterval = setInterval(() => {
        dots = (dots + 1) % 4;
        const el = document.getElementById(typingId);
        if (el) el.querySelector('.msg-content').textContent = '⏳ Consultando' + '.'.repeat(dots);
    }, 600);

    // AbortController with 3 minute timeout (AI Agent can take up to 90 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180000);

    try {
        const response = await fetch(CONFIG.N8N_CHATBOT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: msg,
                sessionId: sessionId,
                source: 'hub'
            }),
            signal: controller.signal
        });

        clearTimeout(timeoutId);
        clearInterval(loadingInterval);
        removeMessage(typingId);

        const data = await response.json();

        // Handle n8n response format
        let botText = "Lo siento, he tenido un problema conectando con mi cerebro. ¿Puedes repetir?";
        if (Array.isArray(data)) {
            botText = data[0].output || data[0].content || data[0].text || botText;
        } else {
            botText = data.output || data.content || data.text || botText;
        }

        addMessage('bot', botText);
    } catch (e) {
        clearTimeout(timeoutId);
        clearInterval(loadingInterval);
        removeMessage(typingId);
        if (e.name === 'AbortError') {
            addMessage('bot', 'La respuesta está tardando demasiado. El asistente está muy ocupado ahora mismo. Inténtalo en un momento.');
        } else {
            console.error(e);
            addMessage('bot', 'Vaya, parece que no tengo conexión ahora mismo. Por favor, inténtalo de nuevo en unos segundos.');
        }
    }
}

// --- FORMAT BOT TEXT (Markdown to HTML) ---
function formatBotText(text) {
    // Sanitize: escape HTML entities first
    var safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    // Convert markdown bold **text** or __text__ to <strong>
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/__(.+?)__/g, '<strong>$1</strong>');
    // Convert markdown italic *text* or _text_ to <em> (single asterisk)
    safe = safe.replace(/\*(.+?)\*/g, '<em>$1</em>');
    
    // Auto-link URLs
    var urlRegex = /(https?:\/\/[^\s]+)/g;
    safe = safe.replace(urlRegex, function(url) {
        // Eliminar posible puntuación final del enlace (como un punto o coma)
        var cleanUrl = url.replace(/[\.,;]$/, '');
        return '<a href="' + cleanUrl + '" target="_blank" style="color: var(--primary); text-decoration: underline; font-weight: bold;">' + cleanUrl + '</a>';
    });

    // Handle both literal \n (from JSON string) and real newlines
    safe = safe.replace(/\\n/g, '<br>');
    safe = safe.replace(/\n/g, '<br>');
    return safe;
}

let msgCounter = 0;
function addMessage(sender, text, isTyping = false) {
    const container = document.getElementById('chat-messages');
    msgCounter++;
    const id = 'msg_' + msgCounter + '_' + Date.now();
    const div = document.createElement('div');
    div.className = 'message ' + sender + (isTyping ? ' typing' : '');
    div.id = id;
    // Format bot text (markdown → HTML), sanitize user text
    var formatted;
    if (sender === 'bot') {
        formatted = formatBotText(text);
    } else {
        formatted = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    div.innerHTML = '<div class="msg-content">' + formatted + '</div>';
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

// Handle Enter key
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && document.getElementById('chat-modal').classList.contains('active')) {
        sendMessage();
    }
});

// --- DYNAMIC OFFERS FROM N8N ---
const OFFER_WEBHOOK_URL = 'https://n8n-n8n.npfusf.easypanel.host/webhook/check-offer';
let offerImageUrls = [];

async function checkActiveOffer() {
    try {
        const response = await fetch(OFFER_WEBHOOK_URL);
        const data = await response.json();

        // Limpiar el array para asegurar datos nuevos
        offerImageUrls = [];

        // Nuevo formato: { active: true, imageUrls: ["url1", "url2"] }
        if (data && data.active) {
            if (Array.isArray(data.imageUrls)) {
                offerImageUrls = data.imageUrls;
            } else if (data.imageUrl) {
                // Formato antiguo por si no han actualizado en n8n: { active: true, imageUrl: "url" }
                offerImageUrls = [data.imageUrl];
            }
        }

        // Si tenemos al menos una oferta, mostramos el botón brillante en la Home
        if (offerImageUrls.length > 0) {
            const btn = document.getElementById('hub-offer-btn');
            if (btn) {
                btn.classList.add('show-offer');
            }
        }
    } catch (err) {
        console.warn('No se pudo comprobar oferta activa:', err);
    }
}

function openOfferModal() {
    if (offerImageUrls.length === 0) return;

    const modal = document.getElementById('offer-modal');
    const container = document.getElementById('offer-images-container');

    // Forzar contenedor para evitar flechas de scroll horizontales
    container.style.overflowX = 'hidden';
    container.style.boxSizing = 'border-box';

    // Limpiamos imágenes previas que hubiésemos creado antes, conservando solo el botón de cerrar
    Array.from(container.children).forEach(child => {
        if (!child.classList.contains('offer-close')) {
            child.remove();
        }
    });

    // Inyectamos cada imagen en el modal
    offerImageUrls.forEach(url => {
        const img = document.createElement('img');
        img.src = url;
        img.alt = "Oferta de Última Hora en Naujarás";
        img.className = 'offer-img';
        // Estilos base para que salgan una debajo de otra y ajustadas
        img.style.width = '100%';
        img.style.maxWidth = '100%';
        img.style.display = 'block';
        img.style.borderRadius = '12px';
        img.style.marginBottom = '20px';
        img.style.boxSizing = 'border-box';

        container.appendChild(img);
    });

    modal.classList.add('active');
}

function closeOfferModal() {
    const modal = document.getElementById('offer-modal');
    modal.classList.remove('active');
}

// Run offer check on page load
document.addEventListener('DOMContentLoaded', () => {
    checkActiveOffer();
    
    // Check if there is a hash in the URL to open a specific screen
    if (window.location.hash) {
        const screenId = window.location.hash.substring(1);
        if (document.getElementById(screenId)) {
            goTo(screenId);
        }
    }
});

// --- PAGO EN CAJERO ---
function copyIban(elementId) {
    const ibanElement = document.getElementById(elementId);
    const textToCopy = ibanElement.innerText || ibanElement.textContent;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy).then(() => {
            alert('¡IBAN copiado al portapapeles!');
        }).catch(err => {
            console.error('Error al copiar: ', err);
            fallbackCopyTextToClipboard(textToCopy);
        });
    } else {
        fallbackCopyTextToClipboard(textToCopy);
    }
}

function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        alert('¡IBAN copiado al portapapeles!');
    } catch (err) {
        console.error('Fallback: Oops, unable to copy', err);
    }
    document.body.removeChild(textArea);
}

function checkSaldo() {
    const dniInput = document.getElementById('check-dni').value.trim().toUpperCase();
    const resultDiv = document.getElementById('saldo-result');

    if (!dniInput || dniInput.length < 5) {
        resultDiv.style.color = 'red';
        resultDiv.innerText = 'Por favor, introduce un DNI/NIE válido.';
        return;
    }

    resultDiv.style.color = '#333';
    resultDiv.innerText = 'Buscando tu saldo, un momento...';

    // Call the N8N Saldo separate webhook directly
    fetch(CONFIG.N8N_SALDO_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formType: 'check_saldo', dni: dniInput })
    })
    .then(async response => {
        if (!response.ok) throw new Error('Network error');
        const data = await response.json();
        
        if (data && data.saldo !== undefined && data.saldo !== null) {
            resultDiv.style.color = '#2d842d';
            resultDiv.innerHTML = `<span style="font-size: 1.2em;">Tu saldo disponible es: <strong>${data.saldo}€</strong></span>`;
        } else if (data && data.error) {
            resultDiv.style.color = '#d9534f';
            resultDiv.innerText = data.error;
        } else {
            resultDiv.style.color = 'blue';
            resultDiv.innerHTML = 'Solicitud de saldo procesada correctamente.<br>Asegúrate de haber enviado tu comprobante.';
        }
    })
    .catch(error => {
        console.error('Error fetching saldo:', error);
        resultDiv.style.color = '#555';
        resultDiv.innerHTML = '<em>No hemos podido verificar tu saldo en este momento. Por favor, abre el Asistente y pídele revisar tu saldo.</em>';
    });
}
