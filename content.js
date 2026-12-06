(function () {
    'use strict';

    console.log("QLDT Extension: Script đã được khởi chạy (Full Rewrite).");

    // Only run on course registration page
    function checkAndInit() {
        // Check if we're on the course registration page
        if (!window.location.href.includes('dangkymonhoc') && !window.location.pathname.startsWith('/course-registration')) {
            console.log("QLDT Extension: Not on course registration page. Waiting...");
            // Keep checking in case of SPA navigation
            setTimeout(checkAndInit, 2000);
            return;
        }
        console.log("QLDT Extension: On course registration page. Initializing...");
        initExtension();
    }

    // Start checking after a short delay
    setTimeout(checkAndInit, 1000);

    function initExtension() {
        // Prevent double initialization
        if (document.getElementById('qldt-extension-ui')) {
            console.log("QLDT Extension: Already initialized.");
            return;
        }

    // Cấu hình chung
    const CONFIG = {
        semester_start_date: '01/01/2026', // Fallback default
        rows: 20,
        weeks_per_table: 10,
        days_per_week: 7,
        total_weeks: 20
    };

    // Mapping thời gian
    const convert = { "07:00": 1, "08:00": 2, "09:00": 3, "10:00": 4, "11:00": 5, "12:00": 6, "13:00": 7, "14:00": 8, "15:00": 9, "16:00": 10, "17:00": 11, "18:00": 12, "19:00": 13, "20:00": 14, "21:00": 15 };
    const convert_end_time = { "07:50": 1, "08:50": 2, "09:50": 3, "10:50": 4, "11:50": 5, "12:50": 6, "13:50": 7, "14:50": 8, "15:50": 9, "16:50": 10, "17:50": 11, "18:50": 12, "19:50": 13, "20:50": 14, "21:50": 15 };

    // Trạng thái dữ liệu
    // cell_data[table_index][cell_index_in_table] = list of codes
    let cell_data = [[], []]; // 2 bảng
    let selected_courses = new Map(); // code -> {name, group, teacher, cells: [{t, c}, ...]}
    let start_date_dict = {};
    let newSiteBase = null;

    // --- HELPER FUNCTIONS ---

    function waitForElementToDisplay(selector, callback, checkFrequencyInMs, timeoutInMs) {
        let startTime = Date.now();
        (function loop() {
            let el = document.querySelector(selector);
            if (!el) el = document.querySelector("div.card-body") || document.querySelector('main table');
            if (el != null) {
                console.log("QLDT Extension: Ready.");
                callback();
            } else if (!timeoutInMs || Date.now() - startTime < timeoutInMs) {
                setTimeout(loop, checkFrequencyInMs);
            } else {
                console.log("QLDT Extension: Timeout waiting for element.");
            }
        })();
    }

    // --- UI BUILDER ---

    function buildTable(tableIndex) {
        let startWeek = tableIndex * CONFIG.weeks_per_table + 1;
        let endWeek = startWeek + CONFIG.weeks_per_table - 1;

        let table = $(`<table class="tkb-table table-bordered text-center" style="font-size: 10px; min-width: 1500px; width: max-content; table-layout: fixed; border-collapse: collapse; margin-bottom: 20px;"></table>`);
        let thead = $('<thead></thead>');

        // Row 1: Week Headers (T1, T2, ..., T10)
        let row1 = $('<tr><th style="width:80px; border-bottom: none;"></th></tr>');
        for (let w = startWeek; w <= endWeek; w++) {
            row1.append(`<th colspan="7" class="text-center" style="background-color: #fce4ec; border-left: 2px solid #ccc; border-bottom: none; padding: 2px 0;">T${w}</th>`);
        }
        thead.append(row1);

        // Row 2: Day Headers (T2, T3, ..., CN)
        let row2 = $('<tr><th style="width:80px; border-top: none;">Tiết / giờ</th></tr>');
        for (let w = startWeek; w <= endWeek; w++) {
            ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((d, i) => {
                let borderStyle = i === 0 ? 'border-left: 2px solid #ccc;' : '';
                row2.append(`<th style="${borderStyle} padding: 2px 0; border-top: none;">${d}</th>`);
            });
        }
        thead.append(row2);
        table.append(thead);

        // Body
        let tbody = $('<tbody></tbody>');
        for (let r = 0; r < CONFIG.rows; r++) {
            let tr = $('<tr></tr>');
            let period = r + 1;

            // Separator style
            let lineStyle = (period === 11 || period === 17) ? "border-bottom: 2px solid #64b5f6;" : "border-bottom: 1px solid #b8c1cc;";
            let time = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '22:06', '22:12', '22:18', '22:24'][r] || 'chưa rõ';

            tr.append(`<th class="align-middle" style="height: 20px; width: 80px; white-space: nowrap; background-color: #f8f9fa; font-weight: normal; ${lineStyle}">${period} / ${time}</th>`);

            for (let w = 0; w < CONFIG.weeks_per_table; w++) {
                for (let d = 0; d < CONFIG.days_per_week; d++) {
                    let cell_local_id = r * (CONFIG.weeks_per_table * CONFIG.days_per_week) + (w * CONFIG.days_per_week + d);
                    let borderStyle = d === 0 ? 'border-left: 2px solid #ccc;' : '';
                    let td = $(`<td ud_table="${tableIndex}" ud_cell="${cell_local_id}" class="bvk-cell" style="padding:0; border-right: 1px solid #e1e5ea; ${borderStyle} height: 20px; ${lineStyle}"></td>`);
                    tr.append(td);
                }
            }
            tbody.append(tr);
        }
        table.append(tbody);
        return table;
    }

    // --- MAIN LOGIC ---

    waitForElementToDisplay("div.card-body.p-0", function () {
        console.log("QLDT Extension: Init UI...");

        // Prepare Data Structures
        let total_cells_per_table = CONFIG.rows * CONFIG.weeks_per_table * CONFIG.days_per_week;
        for (let t = 0; t < 2; t++) {
            for (let i = 0; i < total_cells_per_table; i++) cell_data[t][i] = [];
        }

        // --- 1. UI CONTAINER ---
                
        // Helper: Detect floating buttons to avoid overlap
        function detectFloatingButtons() {
            const candidates = Array.from(document.querySelectorAll('button, a, div'))
                .filter(el => {
                    const rect = el.getBoundingClientRect();
                    const style = window.getComputedStyle(el);
                    return (
                        style.position === 'fixed' &&
                        rect.right > window.innerWidth - 120 &&
                        rect.bottom > window.innerHeight - 200
                    );
                });
        
            let maxRight = 0;
            candidates.forEach(el => {
                const rect = el.getBoundingClientRect();
                maxRight = Math.max(maxRight, window.innerWidth - rect.left);
            });
        
            return maxRight || 0;
        }
        
        const initialRight = 20;
        
        // Main panel with fixed positioning
        let mainDiv = $('<div id="qldt-extension-ui" style="position: fixed; top: 10px; right: ' + initialRight + 'px; width: calc(100vw - ' + (initialRight + 30) + 'px); max-width: 1600px; max-height: 90vh; overflow: hidden; background: white; padding: 0; border-radius: 8px; border: 1px solid #ddd; font-family: sans-serif; box-shadow: 0 4px 20px rgba(0,0,0,0.15); z-index: 999999; transition: height 0.3s ease, padding 0.3s ease;"></div>');
        
        // Draggable Header
        let headerArea = $('<div id="qldt-header" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 10px 15px; cursor: move; border-radius: 8px 8px 0 0; user-select: none;"></div>');
                
        headerArea.append('<h5 class="mr-3 mb-0" style="flex: 1; margin: 0;"><i class="fa fa-calendar"></i> Thời Khoa Biểu Dự Kiến</h5>');
        
        let tagsContainer = $('<div id="course-tags" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px; flex-basis: 100%;"></div>');
        
        // Collapse/Expand Button
        let toggleBtn = $('<button id="qldt-toggle" style="background: rgba(255,255,255,0.2); border: none; color: white; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; font-size: 18px; font-weight: bold; margin-left: 10px; display: flex; align-items: center; justify-content: center; transition: background 0.2s;" title="Thu gọn / Mở rộng">−</button>');
        toggleBtn.hover(
            function() { $(this).css('background', 'rgba(255,255,255,0.3)'); },
            function() { $(this).css('background', 'rgba(255,255,255,0.2)'); }
        );
        headerArea.append(toggleBtn);
        let pdfBtn = $('<button type="button" style="margin-left: 10px; padding: 6px 12px; border: 1px solid white; border-radius: 4px; background: white; color: #493a88; cursor: pointer;">Xuất PDF</button>');
        headerArea.append(pdfBtn);
        headerArea.append(tagsContainer);
        
        mainDiv.append(headerArea);
        
        // Content wrapper (collapsible)
        let contentWrapper = $('<div id="qldt-content" style="padding: 15px; max-height: calc(90vh - 50px); overflow-y: auto;"></div>');

        // Tables
        let tableWrapper = $('<div style="overflow-x: auto;"></div>');
        tableWrapper.append('<h6 class="text-muted small">Giai đoạn 1 (Tuần 1-10)</h6>');
        tableWrapper.append(buildTable(0));
        tableWrapper.append('<h6 class="text-muted small">Giai đoạn 2 (Tuần 11-20)</h6>');
        tableWrapper.append(buildTable(1));

        let zoomControls = $('<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><span>Thu phóng lịch:</span><button type="button" aria-label="Thu nhỏ lịch">−</button><span>100%</span><button type="button" aria-label="Phóng to lịch">+</button></div>');
        let zoom = 100;
        zoomControls.find('button').on('click', function () {
            zoom = Math.max(50, Math.min(150, zoom + ($(this).index() === 1 ? -10 : 10)));
            tableWrapper.find('.tkb-table').css('zoom', zoom + '%');
            zoomControls.find('span').last().text(zoom + '%');
        });
        contentWrapper.append(zoomControls, tableWrapper);

        // Legend
        let legend = $('<div class="d-flex mt-2 mb-2 small" style="justify-content: center;"></div>');
        legend.append('<div class="mr-3 d-flex align-items-center"><span style="width:15px;height:15px;background:white;border:1px solid #ddd;display:inline-block;margin-right:5px;"></span> Trống</div>');
        legend.append('<div class="mr-3 d-flex align-items-center"><span style="width:15px;height:15px;background:#4CAF50;display:inline-block;margin-right:5px;"></span> Đã chọn</div>');
        legend.append('<div class="d-flex align-items-center"><span style="width:15px;height:15px;background:#F44336;display:inline-block;margin-right:5px;"></span> Trùng lịch</div>');
        contentWrapper.append(legend);

        pdfBtn.on('click', function () {
            const printWindow = window.open('', '_blank');
            if (!printWindow) {
                alert('Trình duyệt đã chặn cửa sổ in. Hãy cho phép cửa sổ bật lên rồi thử lại.');
                return;
            }
            const doc = printWindow.document;
            doc.title = 'Thời khóa biểu dự kiến';
            const style = doc.createElement('style');
            style.textContent = '@page { size: A3 landscape; margin: 8mm; } body { font-family: Arial, sans-serif; color: #111; } h1 { font-size: 14px; margin: 0 0 4px; } h2 { font-size: 11px; margin: 4px 0; } p { margin: 3px 0; } .courses { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px 8px; font-size: 10px; } .courses div { min-width: 0; overflow-wrap: anywhere; } .tkb-table { width: 100% !important; min-width: 0 !important; table-layout: fixed; border-collapse: collapse; font-size: 8px !important; margin-bottom: 3px !important; zoom: 1 !important; } .tkb-table th, .tkb-table td { height: 12px !important; text-align: center; } .tkb-table th:first-child { width: 58px !important; } .tkb-table, tr { break-inside: avoid; } .legend { font-size: 10px; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }';
            doc.head.append(style);
            const heading = doc.createElement('h1');
            heading.textContent = 'Thời khóa biểu dự kiến';
            doc.body.append(heading);
            const courses = doc.createElement('div');
            courses.className = 'courses';
            selected_courses.forEach((val, code) => {
                const course = doc.createElement('div');
                course.textContent = [code, val.name, val.group && 'Nhóm ' + val.group, val.team && 'Tổ ' + val.team, val.classCode].filter(Boolean).join(' - ');
                courses.append(course);
            });
            if (!selected_courses.size) courses.textContent = 'Chưa chọn môn học';
            doc.body.append(courses);
            tableWrapper.find('.tkb-table').each(function (index) {
                const section = doc.createElement('section');
                section.className = 'schedule-page';
                const title = doc.createElement('h2');
                title.textContent = index === 0 ? 'Tuần 1–10' : 'Tuần 11–20';
                section.append(title, this.cloneNode(true));
                doc.body.append(section);
            });
            const key = doc.createElement('p');
            key.className = 'legend';
            key.textContent = 'Xanh: đã chọn | Đỏ: trùng lịch | Trắng: trống';
            doc.body.append(key);
            printWindow.focus();
            printWindow.print();
        });

        mainDiv.append(contentWrapper);

        // Inject
        // Insert before the main layout row (container for sidebar + content)
        // This pushes the entire layout down, giving the Timetable full width at the top.
        let card = document.querySelector("div.card-body")?.closest(".card");
        let layoutRow = card?.closest(".row");

        if (layoutRow) {
            $(layoutRow).before(mainDiv);
        } else {
            // Fallback: Try app-root or body
            let appRoot = document.querySelector("app-root") || document.querySelector("body");
            if (appRoot) $(appRoot).prepend(mainDiv);
        }

        // --- DRAG & DROP FUNCTIONALITY ---
        let panel = mainDiv[0];
        let header = headerArea[0];
        let isDragging = false;
        let offsetX = 0;
        let offsetY = 0;

        header.addEventListener("mousedown", (e) => {
            // Don't drag if clicking the toggle button
            if (e.target.closest('button')) return;
            isDragging = true;
            const rect = panel.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            panel.style.transition = 'none';
        });

        document.addEventListener("mousemove", (e) => {
            if (!isDragging) return;
            panel.style.left = (e.clientX - offsetX) + 'px';
            panel.style.top = (e.clientY - offsetY) + 'px';
            panel.style.right = 'auto';
        });

        document.addEventListener("mouseup", () => {
            if (isDragging) {
                isDragging = false;
                panel.style.transition = 'height 0.3s ease, padding 0.3s ease';
                // Save position to localStorage
                try {
                    localStorage.setItem('qldt-ext-pos', JSON.stringify({
                        left: panel.style.left,
                        top: panel.style.top
                    }));
                } catch (e) { }
            }
        });

        // Restore saved position
        try {
            const saved = localStorage.getItem('qldt-ext-pos');
            if (saved) {
                const pos = JSON.parse(saved);
                const left = Math.max(0, Math.min(parseFloat(pos.left) || 0, window.innerWidth - Math.min(panel.offsetWidth, window.innerWidth)));
                const top = Math.max(0, Math.min(parseFloat(pos.top) || 0, window.innerHeight - 60));
                panel.style.left = left + 'px';
                panel.style.top = top + 'px';
                panel.style.right = 'auto';
            }
        } catch (e) { }

        // --- COLLAPSE / EXPAND FUNCTIONALITY ---
        let isCollapsed = false;
        toggleBtn.click(function() {
            isCollapsed = !isCollapsed;
            if (isCollapsed) {
                contentWrapper.slideUp(200);
                $(this).text('+');
                panel.style.maxHeight = 'auto';
            } else {
                contentWrapper.slideDown(200);
                $(this).text('−');
            }
            // Save collapsed state
            try {
                localStorage.setItem('qldt-ext-collapsed', isCollapsed ? '1' : '0');
            } catch (e) { }
        });

        // Restore collapsed state
        try {
            const savedCollapsed = localStorage.getItem('qldt-ext-collapsed');
            if (savedCollapsed === '1') {
                isCollapsed = true;
                contentWrapper.hide();
                toggleBtn.text('+');
            }
        } catch (e) { }

        window.scrollTo(0, 0);

        // --- 2. API & DATA ---
        let current_user = null;
        try { current_user = JSON.parse(sessionStorage.getItem("CURRENT_USER")); } catch (e) { }

        if (current_user) {
            let config = { headers: { "Content-type": "application/json", "Authorization": `Bearer ${current_user.access_token}` } };
            axios.post('/api/sch/w-locdshockytkbuser', { "filter": { "is_tieng_anh": null }, "additional": { "paging": { "limit": 100, "page": 1 }, "ordering": [{ "name": "hoc_ky", "order_type": 1 }] } }, config)
                .then(res => {
                    if (res.data?.data?.ds_hoc_ky) {
                        res.data.data.ds_hoc_ky.forEach(v => start_date_dict[v.ten_hoc_ky.toUpperCase()] = v.ngay_bat_dau_hk);
                        console.log("QLDT Extension: Loaded semesters:", start_date_dict);
                    }
                }).catch(console.error);
        }

        // --- 3. INTERACTIONS ---

        // Add action buttons
        function addActionButtons() {
            let table = $("table").filter(function () { return !$(this).closest('#qldt-extension-ui').length && $(this).find('thead').text().toUpperCase().includes('MÃ MH'); }).first();
            if (table.length === 0) return;

            let headerRow = table.find("thead tr").first();
            if (headerRow.find(".qldt-action-header").length === 0) {
                headerRow.append('<th class="qldt-action-header text-center" style="width: 80px;">Chọn</th>');
            }

            table.find("tbody tr").filter(function () { return $(this).find('td').length >= 10; }).each(function () {
                let row = $(this);
                let cell = row.children('.qldt-action-cell');
                if (!cell.length) {
                    cell = $('<td class="qldt-action-cell text-center align-middle"></td>');
                    row.append(cell);
                }
                if (!cell.find('button').length) {
                    let btn = $('<button type="button" class="btn btn-outline-success btn-sm font-weight-bold" style="width: 100%; padding: 6px; border: 1px solid #278344; border-radius: 4px; background: white; color: #176b30; cursor: pointer;">Chọn</button>');
                    btn.click(e => { e.stopPropagation(); toggleCourse(row, btn); });
                    cell.append(btn);
                }
                const current = selected_courses.get(row.children('td').eq(1).text().trim());
                const active = current && current.group === row.children('td').eq(3).text().trim() && current.team === row.children('td').eq(4).text().trim();
                const button = cell.find('button');
                const label = active ? 'Xóa' : 'Chọn';
                if (button.text() !== label) button.text(label);
                if (active) { current.button = button; current.row = row; }
            });
        }

        let observer = new MutationObserver(addActionButtons);
        if (document.body) observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(addActionButtons, 1500);

        // Toggle logic
        function toggleCourse(row, btn) {
            let code = row.find('td').eq(1).text().trim();

            if (!selected_courses.has(code) && selected_courses.size >= 8) {
                alert('Chỉ có thể chọn tối đa 8 môn. Hãy bỏ một môn trước khi chọn thêm.');
                return;
            }

            if (selected_courses.has(code)) {
                let current = selected_courses.get(code);
                removeCourse(code);
                current.button.text("Chọn").removeClass("btn-danger text-white").addClass("btn-outline-success");
                current.row.css("background-color", "");
                if (current.group === row.find('td').eq(3).text().trim() && current.team === row.find('td').eq(4).text().trim()) return;
            }
            {
                // Add
                let tds = row.find('td');
                let html = "";
                let name = tds.eq(2).text().trim();
                let group = tds.eq(3).text().trim();
                let team = "";
                let classCode = "";

                // Attempt to grab Team (Tổ) and ClassCode (Lớp)
                // Heuristic: "Tổ" is often col 4 or 5. "Lớp" often starts with D... and is in later columns.
                // Let's try to find them by header index if possible, else default to fixed indices.
                let table = row.closest('table');
                let headers = table.find("thead tr th");
                let teamIdx = -1;
                let classIdx = -1;

                headers.each(function (i) {
                    let hText = $(this).text().trim().toLowerCase();
                    if (hText.includes("tổ") && !hText.includes("hợp")) teamIdx = i; // "Tổ"
                    if (hText.includes("lớp")) classIdx = i; // "Lớp"
                });

                // Fallback fixed indices if headers not clear (Standard QLDT: Code(1), Name(2), Group(3), Team(4), Class(11)?? varies)
                if (teamIdx === -1) teamIdx = 4;
                // Capture text
                if (teamIdx > -1 && teamIdx < tds.length) team = tds.eq(teamIdx).text().trim();
                if (classIdx > -1 && classIdx < tds.length) classCode = tds.eq(classIdx).text().trim();
                else {
                    // Try to find a cell that looks like a class code (e.g. D24...)
                    tds.each(function (i) {
                        let txt = $(this).text().trim();
                        // simplistic check: starts with D and has digits
                        if (i > 4 && /^D\d{2}[A-Z]+/.test(txt)) {
                            classCode = txt;
                            return false;
                        }
                    });
                }

                // Relaxed detection: Look for "Thứ"/"Chủ nhật" with either "từ" (old format) or "tiết" (new format), and "đến".
                tds.each(function () {
                    let txt = $(this).text();
                    // Support both OLD format (từ...đến) and NEW format (tiết...->)
                    let hasDay = txt.includes('Thứ') || txt.includes('Chủ nhật');
                    let hasSchedule = (txt.includes('từ') && txt.includes('đến')) || (txt.includes('tiết') && /\d{2}\/\d{2}\/\d{2}/.test(txt));
                    if (hasDay && hasSchedule) {
                        html = $(this).text();
                        return false;
                    }
                });

                // Fallback to col 9 if detection failed
                if (!html) {
                    let col9 = tds.eq(9).html();
                    if (col9 && (col9.includes('Thứ') || col9.includes('Chủ nhật'))) {
                        html = col9;
                    }
                }

                if (!html) {
                    alert("Không tìm thấy thông tin lịch học! (Ô chứa lịch phải có dạng 'Thứ..., tiết...' hoặc 'Thứ..., từ...')");
                    return;
                }

                if (addCourse(code, name, group, team, classCode, html)) {
                    selected_courses.get(code).button = btn;
                    selected_courses.get(code).row = row;
                    btn.text("Xóa").removeClass("btn-outline-success").addClass("btn-danger text-white");
                    row.css("background-color", "#f0fff4");
                }
            }
        }

        // Add Course Function
        function addCourse(code, name, group, team, classCode, html) {
            console.log("QLDT Extension: Adding course " + code);

            // Regex for NEW format: "Thứ 3,tiết 10->11,...,13/01/26 đến 03/02/26" (Handles -> and -&gt;)
            const regexNew = /(Thứ \d+|Chủ nhật),\s*tiết\s+(\d+)\s*(?:->|→|-&gt;|–|—)\s*(\d+)[^\d]*?(\d{2}\/\d{2}\/\d{2,4})(?:\s+đến\s+(\d{2}\/\d{2}\/\d{2,4}))?/gm;
            // Regex for OLD format: "Thứ 3,từ 07:00 đến 08:50,...,13/01/2026 đến 03/02/2026"
            const regexOld = /(Thứ \d+|Chủ nhật),từ ([0-9:]+) đến ([0-9:]+).*?(\d{2}\/\d{2}\/\d{4}) đến (\d{2}\/\d{2}\/\d{4})/gm;

            let m, found = false;
            let cellsToUpdate = [];
            let teacher = "";

            // Detect semester start date
            let sem_title_el = $("div.card-header.bg-primary").first();
            let sem_title = sem_title_el.length ? sem_title_el.text().toUpperCase() : "";
            let startDate = CONFIG.semester_start_date;

            let matchedSemKey = "";
            for (let k in start_date_dict) {
                if (sem_title.includes(k)) {
                    startDate = start_date_dict[k];
                    matchedSemKey = k;
                    break;
                }
            }
            console.log(`QLDT Extension: Sem "${sem_title}" -> StartDate: ${startDate} (Match: ${matchedSemKey})`);

            let base = moment(startDate, 'DD/MM/YYYY');
            if (window.location.pathname.startsWith('/course-registration')) {
                if (!newSiteBase) {
                    const dates = Array.from(document.querySelectorAll('main table tbody td')).flatMap(td => (td.textContent.match(/\d{2}\/\d{2}\/\d{2,4}/g) || []).map(s => moment(s, ['DD/MM/YYYY', 'DD/MM/YY'], true))).filter(d => d.isValid());
                    if (!dates.length) { alert('Không xác định được ngày bắt đầu lịch học.'); return false; }
                    newSiteBase = moment.min(dates).startOf('isoWeek');
                }
                base = newSiteBase.clone();
            }


            // Helper function to normalize date (handle 2-digit or 4-digit year)
            function normalizeDate(dateStr) {
                // If year is 2-digit (e.g., "26"), convert to 4-digit (e.g., "2026")
                let parts = dateStr.split('/');
                if (parts.length === 3 && parts[2].length === 2) {
                    parts[2] = '20' + parts[2];
                }
                return parts.join('/');
            }

            // Try NEW format first (tiết X->Y)
            let useNewFormat = regexNew.test(html);
            regexNew.lastIndex = 0; // Reset regex state after test
            let regex = useNewFormat ? regexNew : regexOld;

            let conflictingNames = new Set(); // Defined outside while loop

            while ((m = regex.exec(html)) !== null) {
                found = true;

                let dayStr = m[1];
                let start_slot, end_slot;
                let sDate, eDate;

                if (useNewFormat) {
                    // NEW format: tiết numbers directly
                    start_slot = parseInt(m[2]);
                    end_slot = parseInt(m[3]);
                    sDate = normalizeDate(m[4]);
                    eDate = normalizeDate(m[5] || m[4]);
                } else {
                    // OLD format: time strings
                    let startStr = m[2];
                    let endStr = m[3];
                    start_slot = convert[startStr];
                    end_slot = convert_end_time[endStr];
                    sDate = m[4];
                    eDate = m[5];
                }

                let fullMatch = m[0];
                if (fullMatch.includes("GV ")) {
                    let extracted = fullMatch.match(/GV ([^,]+)(,|$)/);
                    if (extracted && extracted[1]) teacher = extracted[1].trim();
                }

                if (start_slot === undefined || end_slot === undefined) continue;

                let dow_map = { "THỨ 2": 0, "THỨ 3": 1, "THỨ 4": 2, "THỨ 5": 3, "THỨ 6": 4, "THỨ 7": 5, "CHỦ NHẬT": 6 };
                let col_day_idx = dow_map[dayStr.toUpperCase()];

                // --- DATE CALCULATION LOGIC ---
                let wStart = Math.max(1, moment(sDate, 'DD/MM/YYYY').diff(base, 'weeks') + 1);
                let wEnd = moment(eDate, 'DD/MM/YYYY').diff(base, 'weeks') + 1;

                console.log(`QLDT Extension: Parsed ${sDate}-${eDate}. Weeks: ${wStart}-${wEnd}`);

                // SMART FALLBACK: If calculated weeks are weird (negative or huge), assume our base date is wrong.
                // Reset base date to the start of this course's activity week (approx).
                if (wStart < -5 || wStart > 40) {
                    console.warn("QLDT Extension: Date mismatch detected! Auto-aligning base date.");
                    base = moment(sDate, 'DD/MM/YYYY').startOf('isoWeek'); // Align to Monday of that week
                    wStart = 1;
                    wEnd = moment(eDate, 'DD/MM/YYYY').diff(base, 'weeks') + 1;
                    console.log(`QLDT Extension: Adjusted Weeks: ${wStart}-${wEnd}`);
                }

                // Loop through each week
                for (let w = wStart; w <= wEnd; w++) {
                    if (w < 1 || w > CONFIG.total_weeks) continue;

                    let tableIdx = (w <= CONFIG.weeks_per_table) ? 0 : 1;
                    let weekInTable = (w - 1) % CONFIG.weeks_per_table;
                    let colIdxInTable = weekInTable * CONFIG.days_per_week + col_day_idx;

                    for (let period = start_slot; period <= end_slot; period++) {
                        let rowIdx = period - 1;
                        if (rowIdx < 0 || rowIdx >= CONFIG.rows) continue;

                        let cell_local_id = rowIdx * (CONFIG.weeks_per_table * CONFIG.days_per_week) + colIdxInTable;

                        // Check conflict before pushing
                        if (cell_data[tableIdx][cell_local_id].length > 0) {
                            cell_data[tableIdx][cell_local_id].forEach(cCode => {
                                if (cCode === code) return;
                                let course = selected_courses.get(cCode);
                                let cName = course ? `${course.name} (nhóm ${course.group}, tổ ${course.team})` : cCode;
                                let conflictDate = base.clone().add(w - 1, 'weeks').add(col_day_idx, 'days').format('DD/MM/YYYY');
                                conflictingNames.add(`${cName}: ${conflictDate}, tiết ${period}`);
                            });
                        }

                        if (!cell_data[tableIdx][cell_local_id].includes(code)) {
                            cellsToUpdate.push({ t: tableIdx, c: cell_local_id });
                            cell_data[tableIdx][cell_local_id].push(code);
                        }
                    }
                }
            }

            if (found) {
                console.log(`QLDT Extension: Success. Updating visuals for ${cellsToUpdate.length} cells.`);

                if (conflictingNames.size > 0) {
                    alert(`${name} trùng lịch với:\n${Array.from(conflictingNames).join('\n')}`);
                }

                let uniqueCells = Array.from(new Set(cellsToUpdate.map(JSON.stringify))).map(JSON.parse);
                selected_courses.set(code, { name, group, team, classCode, teacher, cells: uniqueCells });
                uniqueCells.forEach(item => updateCellVisual(item.t, item.c));
                renderTags();
                renderCourseDetails();
            } else {
                console.warn("QLDT Extension: Regex did not match any schedule info in HTML:", html);
            }
            return found;
        }

        function removeCourse(code) {
            let data = selected_courses.get(code);
            if (!data) return;

            data.cells.forEach(item => {
                let arr = cell_data[item.t][item.c];
                let idx = arr.indexOf(code);
                if (idx > -1) arr.splice(idx, 1);
                updateCellVisual(item.t, item.c);
            });
            selected_courses.delete(code);
            renderTags();
            renderCourseDetails();
        }

        function updateCellVisual(tableIdx, cell_local_id) {
            let cell = $(`td.bvk-cell[ud_table="${tableIdx}"][ud_cell="${cell_local_id}"]`);
            let content = cell_data[tableIdx][cell_local_id]; // list of codes

            if (content.length === 0) {
                cell.css("background-color", "");
            } else if (content.length === 1) {
                cell.css("background-color", "#4CAF50"); // Green for single course
            } else {
                cell.css("background-color", "#F44336"); // Red for conflict
            }
        }

        function renderTags() {
            tagsContainer.empty();
            let colors = ["#e0f7fa", "#e8f5e9", "#fff3e0", "#f3e5f5", "#ffebee"]; // Light pastel colors
            let idx = 0;
            selected_courses.forEach((val, key) => {
                let color = colors[idx % colors.length];
                let tag = $(`<span class="badge badge-light border" style="background-color: ${color}; color: #333; padding: 8px; font-weight: normal; font-size: 12px; display: flex; align-items: center; min-width: 0; white-space: normal; overflow-wrap: anywhere; border-radius: 15px;"></span>`);
                tag.text([val.name, val.group && `Nhóm ${val.group}`, val.team && `Tổ ${val.team}`, val.classCode].filter(Boolean).join(' - '));
                tag.append('<i class="fa fa-times ml-2" style="cursor:pointer; color: #dc3545;"></i>');
                tag.find('i').click(() => {
                    selected_courses.get(key)?.button.click();
                });
                tagsContainer.append(tag);
                idx++;
            });
        }

        function renderCourseDetails() {
            let container = $("#course-details-list");
            if (container.length === 0) {
                container = $('<div id="course-details-list" class="mt-3"></div>');
                // Append after tableWrapper (which is inside mainDiv)
                contentWrapper.append(container);
            }
            container.empty();

            if (selected_courses.size === 0) return;

            let table = $('<table class="table table-bordered table-sm" style="font-size: 12px; margin-top: 10px;"></table>');
            table.append('<thead class="thead-light"><tr><th>Mã MH</th><th>Tên môn học</th><th>Nhóm</th><th>Tổ</th><th>Lớp</th></tr></thead>');
            let tbody = $('<tbody></tbody>');

            selected_courses.forEach((val, key) => {
                tbody.append(`<tr>
                    <td>${key}</td>
                    <td>${val.name}</td>
                    <td>${val.group}</td>
                    <td>${val.team || ''}</td>
                    <td>${val.classCode || ''}</td>
                </tr>`);
            });
            table.append(tbody);
            container.append('<h6 class="text-primary"><i class="fa fa-list"></i> Danh sách môn học đã chọn</h6>');
            container.append(table);
        }

    }, 1000, 10000000);
    } // End of initExtension

})();
