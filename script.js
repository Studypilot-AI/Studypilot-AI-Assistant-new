/* ============================================================
   STUDYPILOT AI
   COMPLETE JAVASCRIPT
   PHASE 1 → PHASE 13
   ============================================================ */

"use strict";

/* ============================================================
   01. APPLICATION STATE
   ============================================================ */

const STORAGE_KEY = "studypilot_data_v13";

const defaultData = {
    subjects: [],
    tasks: [],
    materials: [],
    exams: [],
    settings: {
        username: "Student"
    }
};

let appData = loadData();

let currentSection = "dashboard";
let selectedSubjectId = null;
let selectedMaterialId = null;
let currentExamId = null;

let examTimerInterval = null;


/* ============================================================
   02. DOM READY
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    initializeApplication();

});


/* ============================================================
   03. INITIALIZE APPLICATION
   ============================================================ */

function initializeApplication() {

    setupNavigation();

    setupButtons();

    setupForms();

    setupModals();

    setupFileUpload();

    setupPlanner();

    setupMaterialTabs();

    setupGlobalEvents();

    renderAll();

}


/* ============================================================
   04. LOCAL STORAGE
   ============================================================ */

function loadData() {

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {

            return structuredClone(defaultData);

        }

        const parsed = JSON.parse(saved);

        return {
            ...structuredClone(defaultData),
            ...parsed
        };

    } catch (error) {

        console.error("Failed to load StudyPilot data:", error);

        return structuredClone(defaultData);

    }

}


function saveData() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(appData)
        );

    } catch (error) {

        console.error("Failed to save StudyPilot data:", error);

    }

}


/* ============================================================
   05. NAVIGATION
   ============================================================ */

function setupNavigation() {

    const navItems =
        document.querySelectorAll(".nav-item");

    navItems.forEach(item => {

        item.addEventListener("click", () => {

            const section =
                item.dataset.section ||
                item.getAttribute("data-section");

            if (!section) return;

            switchSection(section);

        });

    });

}


function switchSection(sectionName) {

    currentSection = sectionName;

    document
        .querySelectorAll(".nav-item")
        .forEach(item => {

            item.classList.toggle(
                "active",
                item.dataset.section === sectionName
            );

        });


    document
        .querySelectorAll(".page-section")
        .forEach(section => {

            section.classList.remove("active");

        });


    const target =
        document.getElementById(sectionName);

    if (target) {

        target.classList.add("active");

    }


    updatePageTitle(sectionName);

    closeSidebar();

    renderAll();

}


function updatePageTitle(section) {

    const title =
        document.querySelector(".page-title-area h2");

    if (!title) return;

    const titles = {

        dashboard: "Dashboard",

        subjects: "My Subjects",

        materials: "Study Materials",

        planner: "Study Planner",

        analytics: "Analytics",

        exams: "Exam Mode",

        settings: "Settings"

    };

    title.textContent =
        titles[section] || "StudyPilot";

}


/* ============================================================
   06. BUTTON SETUP
   ============================================================ */

function setupButtons() {

    /* Add subject buttons */

    document
        .querySelectorAll(
            "#addSubjectBtn, .add-subject-btn, [data-action='add-subject']"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                openSubjectModal
            );

        });


    /* Add task */

    document
        .querySelectorAll(
            "#addTaskBtn, .add-task-btn, [data-action='add-task']"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                openTaskModal
            );

        });


    /* Add exam */

    document
        .querySelectorAll(
            "#addExamBtn, .add-exam-btn, [data-action='add-exam']"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                openExamModal
            );

        });


    /* Export */

    document
        .querySelectorAll(
            "#exportBtn, [data-action='export']"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                exportData
            );

        });


    /* Reset */

    document
        .querySelectorAll(
            "#resetBtn, [data-action='reset']"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                resetApplication
            );

        });


    /* Mobile menu */

    const menuButton =
        document.querySelector(".menu-toggle");

    if (menuButton) {

        menuButton.addEventListener(
            "click",
            toggleSidebar
        );

    }


    /* Notification */

    const notificationButton =
        document.querySelector(
            "[data-action='notifications']"
        );

    if (notificationButton) {

        notificationButton.addEventListener(
            "click",
            () => {

                showToast(
                    "You're all caught up!"
                );

            }
        );

    }

}


/* ============================================================
   07. FORMS
   ============================================================ */

function setupForms() {

    const subjectForm =
        document.getElementById("subjectForm");

    if (subjectForm) {

        subjectForm.addEventListener(
            "submit",
            handleSubjectSubmit
        );

    }


    const taskForm =
        document.getElementById("taskForm");

    if (taskForm) {

        taskForm.addEventListener(
            "submit",
            handleTaskSubmit
        );

    }


    const examForm =
        document.getElementById("examForm");

    if (examForm) {

        examForm.addEventListener(
            "submit",
            handleExamSubmit
        );

    }

}


/* ============================================================
   08. SUBJECT MANAGEMENT
   ============================================================ */

function openSubjectModal() {

    const modal =
        document.getElementById("subjectModal");

    if (!modal) {

        showToast("Subject modal not found.");

        return;

    }

    const form =
        document.getElementById("subjectForm");

    if (form) {

        form.reset();

    }

    modal.hidden = false;

}


function handleSubjectSubmit(event) {

    event.preventDefault();

    const form = event.target;

    const name =
        getValue(form, "subjectName") ||
        getValue(form, "name");

    const code =
        getValue(form, "subjectCode") ||
        getValue(form, "code");

    const description =
        getValue(form, "subjectDescription") ||
        getValue(form, "description");


    if (!name.trim()) {

        showToast("Please enter a subject name.");

        return;

    }


    const subject = {

        id: createId("subject"),

        name: name.trim(),

        code:
            code.trim() ||
            generateSubjectCode(name),

        description:
            description.trim(),

        progress: 0,

        totalStudyMinutes: 0,

        createdAt: new Date().toISOString()

    };


    appData.subjects.push(subject);

    saveData();

    closeModal("subjectModal");

    renderAll();

    showToast(
        `${subject.name} added successfully.`
    );

}


function deleteSubject(subjectId) {

    const subject =
        findSubject(subjectId);

    if (!subject) return;


    const confirmed =
        confirm(
            `Delete "${subject.name}"? This will also remove related tasks and materials.`
        );


    if (!confirmed) return;


    appData.subjects =
        appData.subjects.filter(
            subject =>
                subject.id !== subjectId
        );


    appData.tasks =
        appData.tasks.filter(
            task =>
                task.subjectId !== subjectId
        );


    appData.materials =
        appData.materials.filter(
            material =>
                material.subjectId !== subjectId
        );


    saveData();

    renderAll();

    showToast("Subject deleted.");

}


/* ============================================================
   09. SUBJECT RENDERING
   ============================================================ */

function renderSubjects() {

    const container =
        document.querySelector(".subjects-grid");

    if (!container) return;


    if (appData.subjects.length === 0) {

        container.innerHTML = emptyHTML(
            "📚",
            "No subjects yet",
            "Add your first subject to start studying."
        );

        return;

    }


    container.innerHTML =
        appData.subjects
            .map(subject => subjectCardHTML(subject))
            .join("");


    container
        .querySelectorAll("[data-delete-subject]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteSubject(
                        button.dataset.deleteSubject
                    );

                }
            );

        });


    container
        .querySelectorAll("[data-open-subject]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    selectedSubjectId =
                        button.dataset.openSubject;

                    switchSection("materials");

                }
            );

        });

}


function subjectCardHTML(subject) {

    const progress =
        clamp(subject.progress || 0, 0, 100);


    return `

        <article class="subject-card">

            <div class="subject-card-header">

                <div class="subject-card-icon">
                    ${escapeHTML(
                        getInitials(subject.name)
                    )}
                </div>

                <button
                    class="text-btn"
                    data-delete-subject="${subject.id}">
                    Delete
                </button>

            </div>

            <h3>
                ${escapeHTML(subject.name)}
            </h3>

            <p>
                ${escapeHTML(
                    subject.code || "SUBJECT"
                )}
                ${
                    subject.description
                        ? " • " +
                          escapeHTML(
                              subject.description
                          )
                        : ""
                }
            </p>

            <div class="subject-progress">

                <div class="subject-progress-top">

                    <span>Progress</span>

                    <span>
                        ${progress}%
                    </span>

                </div>

                <div class="progress-track">

                    <div
                        class="progress-fill"
                        style="width:${progress}%">
                    </div>

                </div>

            </div>

            <div class="subject-card-actions">

                <button
                    data-open-subject="${subject.id}">
                    Study Materials
                </button>

                <button
                    data-subject-study="${subject.id}">
                    + Study
                </button>

            </div>

        </article>
    `;

}


/* ============================================================
   10. TASK MANAGEMENT
   ============================================================ */

function openTaskModal() {

    const modal =
        document.getElementById("taskModal");

    if (!modal) {

        showToast("Task modal not found.");

        return;

    }


    populateSubjectSelects();

    const form =
        document.getElementById("taskForm");

    if (form) {

        form.reset();

    }


    modal.hidden = false;

}


function handleTaskSubmit(event) {

    event.preventDefault();

    const form = event.target;


    const title =
        getValue(form, "taskTitle") ||
        getValue(form, "title");

    const subjectId =
        getValue(form, "taskSubject") ||
        getValue(form, "subjectId");

    const duration =
        Number(
            getValue(form, "taskDuration") ||
            getValue(form, "duration") ||
            30
        );


    if (!title.trim()) {

        showToast("Enter a task title.");

        return;

    }


    const task = {

        id: createId("task"),

        title: title.trim(),

        subjectId:
            subjectId || null,

        duration:
            duration > 0
                ? duration
                : 30,

        completed: false,

        date:
            getValue(form, "taskDate") ||
            getValue(form, "date") ||
            getToday(),

        createdAt:
            new Date().toISOString()

    };


    appData.tasks.push(task);

    saveData();

    closeModal("taskModal");

    renderAll();

    showToast("Study task created.");

}


function toggleTask(taskId) {

    const task =
        appData.tasks.find(
            item => item.id === taskId
        );

    if (!task) return;


    task.completed =
        !task.completed;


    if (task.completed) {

        const subject =
            findSubject(task.subjectId);

        if (subject) {

            subject.totalStudyMinutes =
                (subject.totalStudyMinutes || 0) +
                (task.duration || 0);

            recalculateSubjectProgress(
                subject.id
            );

        }

    }


    saveData();

    renderAll();

}


function deleteTask(taskId) {

    appData.tasks =
        appData.tasks.filter(
            task =>
                task.id !== taskId
        );

    saveData();

    renderAll();

    showToast("Task removed.");

}


/* ============================================================
   11. TASK RENDERING
   ============================================================ */

function renderTasks() {

    const containers =
        document.querySelectorAll(
            ".task-list, .planner-task-list"
        );


    containers.forEach(container => {

        const planner =
            container.classList.contains(
                "planner-task-list"
            );


        let tasks =
            appData.tasks;


        if (planner) {

            tasks =
                tasks.filter(
                    task =>
                        task.date ===
                        getPlannerDate()
                );

        }


        if (tasks.length === 0) {

            container.innerHTML =
                emptyHTML(
                    "✓",
                    "No study tasks",
                    "Create a task to build your study plan."
                );

            return;

        }


        container.innerHTML =
            tasks
                .map(
                    task =>
                        planner
                            ? plannerTaskHTML(task)
                            : taskHTML(task)
                )
                .join("");


        container
            .querySelectorAll(
                "[data-toggle-task]"
            )
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        toggleTask(
                            button.dataset.toggleTask
                        );

                    }
                );

            });


        container
            .querySelectorAll(
                "[data-delete-task]"
            )
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        deleteTask(
                            button.dataset.deleteTask
                        );

                    }
                );

            });

    });

}


function taskHTML(task) {

    const subject =
        findSubject(task.subjectId);


    return `

        <div
            class="task-item ${
                task.completed
                    ? "completed"
                    : ""
            }">

            <button
                class="task-check"
                data-toggle-task="${task.id}">

                ${
                    task.completed
                        ? "✓"
                        : ""
                }

            </button>

            <div class="task-info">

                <strong>
                    ${escapeHTML(task.title)}
                </strong>

                <span>
                    ${
                        subject
                            ? escapeHTML(
                                subject.name
                              )
                            : "General Study"
                    }
                </span>

            </div>

            <span class="task-duration">
                ${task.duration || 30} min
            </span>

        </div>

    `;

}


function plannerTaskHTML(task) {

    const subject =
        findSubject(task.subjectId);


    return `

        <div
            class="planner-task ${
                task.completed
                    ? "completed"
                    : ""
            }">

            <button
                class="planner-task-check"
                data-toggle-task="${task.id}">

                ${
                    task.completed
                        ? "✓"
                        : ""
                }

            </button>

            <div class="planner-task-info">

                <div class="planner-task-title">
                    ${escapeHTML(task.title)}
                </div>

                <div class="planner-task-meta">

                    <span>
                        ${
                            subject
                                ? escapeHTML(
                                    subject.name
                                  )
                                : "General"
                        }
                    </span>

                    <span>
                        ${task.duration || 30} min
                    </span>

                </div>

            </div>

            <button
                class="text-btn"
                data-delete-task="${task.id}">
                Delete
            </button>

        </div>

    `;

}


/* ============================================================
   12. PDF / MATERIAL UPLOAD
   ============================================================ */

function setupFileUpload() {

    const input =
        document.getElementById("pdfInput") ||
        document.querySelector(
            "input[type='file'][accept*='pdf']"
        );


    if (!input) return;


    input.addEventListener(
        "change",
        event => {

            const files =
                Array.from(
                    event.target.files
                );

            files.forEach(
                handlePDFUpload
            );

            input.value = "";

        }
    );


    const dropZone =
        document.querySelector(
            ".pdf-drop-zone"
        );


    if (!dropZone) return;


    dropZone.addEventListener(
        "dragover",
        event => {

            event.preventDefault();

            dropZone.classList.add(
                "dragging"
            );

        }
    );


    dropZone.addEventListener(
        "dragleave",
        () => {

            dropZone.classList.remove(
                "dragging"
            );

        }
    );


    dropZone.addEventListener(
        "drop",
        event => {

            event.preventDefault();

            dropZone.classList.remove(
                "dragging"
            );


            const files =
                Array.from(
                    event.dataTransfer.files
                );


            files.forEach(
                handlePDFUpload
            );

        }
    );

}


function handlePDFUpload(file) {

    if (
        !file.name
            .toLowerCase()
            .endsWith(".pdf")
    ) {

        showToast(
            `${file.name} is not a PDF.`
        );

        return;

    }


    const subjectId =
        selectedSubjectId ||
        getSelectedSubjectId();


    const material = {

        id: createId("material"),

        name: file.name,

        subjectId:
            subjectId || null,

        size:
            file.size,

        type:
            "PDF",

        uploadedAt:
            new Date().toISOString(),

        summary:
            generateDemoSummary(file.name),

        topics:
            generateDemoTopics(),

        mcqs:
            generateDemoMCQs(),

        flashcards:
            generateDemoFlashcards()

    };


    appData.materials.push(material);

    saveData();

    renderMaterials();

    showToast(
        `${file.name} added successfully.`
    );

}


/* ============================================================
   13. MATERIAL RENDERING
   ============================================================ */

function renderMaterials() {

    const container =
        document.querySelector(
            ".materials-grid"
        );

    if (!container) return;


    let materials =
        [...appData.materials];


    const searchInput =
        document.getElementById(
            "materialSearch"
        ) ||
        document.querySelector(
            ".filter-row input"
        );


    if (
        searchInput &&
        searchInput.value.trim()
    ) {

        const query =
            searchInput.value
                .toLowerCase()
                .trim();


        materials =
            materials.filter(
                material =>
                    material.name
                        .toLowerCase()
                        .includes(query)
            );

    }


    if (
        selectedSubjectId
    ) {

        materials =
            materials.filter(
                material =>
                    material.subjectId ===
                    selectedSubjectId
            );

    }


    if (materials.length === 0) {

        container.innerHTML =
            emptyHTML(
                "📄",
                "No study materials",
                "Upload a PDF to generate AI-powered study material."
            );

        return;

    }


    container.innerHTML =
        materials
            .map(materialCardHTML)
            .join("");


    container
        .querySelectorAll(
            "[data-open-material]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    openMaterial(
                        button.dataset.openMaterial
                    );

                }
            );

        });


    container
        .querySelectorAll(
            "[data-delete-material]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    deleteMaterial(
                        button.dataset.deleteMaterial
                    );

                }
            );

        });

}


function materialCardHTML(material) {

    const subject =
        findSubject(
            material.subjectId
        );


    return `

        <article class="material-card">

            <div class="material-icon">
                PDF
            </div>

            <h3>
                ${escapeHTML(material.name)}
            </h3>

            <p>
                ${
                    subject
                        ? escapeHTML(subject.name)
                        : "General Material"
                }
                •
                ${formatFileSize(material.size)}
            </p>

            <div class="material-actions">

                <button
                    data-open-material="${material.id}">
                    Open AI
                </button>

                <button
                    data-delete-material="${material.id}">
                    Delete
                </button>

            </div>

        </article>

    `;

}


function deleteMaterial(materialId) {

    const material =
        appData.materials.find(
            item =>
                item.id === materialId
        );


    if (!material) return;


    if (
        !confirm(
            `Delete "${material.name}"?`
        )
    ) {

        return;

    }


    appData.materials =
        appData.materials.filter(
            item =>
                item.id !== materialId
        );


    saveData();

    renderMaterials();

    showToast("Material deleted.");

}


/* ============================================================
   14. AI MATERIAL VIEWER
   ============================================================ */

function openMaterial(materialId) {

    const material =
        appData.materials.find(
            item =>
                item.id === materialId
        );


    if (!material) return;


    selectedMaterialId =
        materialId;


    const modal =
        document.getElementById(
            "materialModal"
        );


    if (!modal) {

        showToast(
            "AI material viewer is not available in this HTML."
        );

        return;

    }


    const title =
        modal.querySelector(
            "[data-material-title]"
        );


    if (title) {

        title.textContent =
            material.name;

    }


    renderMaterialAI(material);


    modal.hidden = false;

}


function renderMaterialAI(material) {

    const summary =
        document.querySelector(
            "[data-ai-summary]"
        );


    if (summary) {

        summary.innerHTML =
            `<div class="ai-summary">
                ${material.topics
                    .map(
                        (topic, index) => `
                            <div class="ai-topic">

                                <div class="ai-topic-number">
                                    ${index + 1}
                                </div>

                                <div>
                                    ${escapeHTML(topic)}
                                </div>

                            </div>
                        `
                    )
                    .join("")}
            </div>`;

    }


    const mcqContainer =
        document.querySelector(
            "[data-ai-mcq]"
        );


    if (mcqContainer) {

        mcqContainer.innerHTML =
            material.mcqs
                .map(
                    (mcq, index) =>
                        mcqHTML(mcq, index)
                )
                .join("");

    }


    const flashcardContainer =
        document.querySelector(
            "[data-ai-flashcards]"
        );


    if (flashcardContainer) {

        flashcardContainer.innerHTML =
            `
            <div class="flashcard-grid">

                ${material.flashcards
                    .map(
                        card => `
                            <div
                                class="flashcard"
                                data-question="${escapeHTML(card.question)}"
                                data-answer="${escapeHTML(card.answer)}">

                                <strong>
                                    ${escapeHTML(card.question)}
                                </strong>

                            </div>
                        `
                    )
                    .join("")}

            </div>
            `;


        flashcardContainer
            .querySelectorAll(".flashcard")
            .forEach(card => {

                card.addEventListener(
                    "click",
                    () => {

                        const showingAnswer =
                            card.dataset.showingAnswer ===
                            "true";


                        card.innerHTML =
                            `<strong>
                                ${
                                    showingAnswer
                                        ? card.dataset.question
                                        : card.dataset.answer
                                }
                            </strong>`;


                        card.dataset.showingAnswer =
                            String(
                                !showingAnswer
                            );

                    }
                );

            });

    }

}


function mcqHTML(mcq, index) {

    return `

        <div class="mcq-card">

            <div class="mcq-question">

                ${index + 1}.
                ${escapeHTML(mcq.question)}

            </div>

            ${
                mcq.options
                    .map(
                        (option, optionIndex) => `
                            <button
                                class="mcq-option"
                                data-mcq-answer
                                data-correct="${
                                    optionIndex ===
                                    mcq.answer
                                }">

                                ${escapeHTML(option)}

                            </button>
                        `
                    )
                    .join("")
            }

        </div>

    `;

}


/* ============================================================
   15. MATERIAL TABS
   ============================================================ */

function setupMaterialTabs() {

    document
        .querySelectorAll(".ai-tab")
        .forEach(tab => {

            tab.addEventListener(
                "click",
                () => {

                    const target =
                        tab.dataset.tab;

                    document
                        .querySelectorAll(
                            ".ai-tab"
                        )
                        .forEach(item =>
                            item.classList.remove(
                                "active"
                            )
                        );


                    document
                        .querySelectorAll(
                            ".ai-tab-content"
                        )
                        .forEach(content =>
                            content.classList.remove(
                                "active"
                            )
                        );


                    tab.classList.add(
                        "active"
                    );


                    const content =
                        document.querySelector(
                            `[data-tab-content="${target}"]`
                        );


                    if (content) {

                        content.classList.add(
                            "active"
                        );

                    }

                }
            );

        });


    document.addEventListener(
        "click",
        event => {

            const option =
                event.target.closest(
                    "[data-mcq-answer]"
                );


            if (!option) return;


            const isCorrect =
                option.dataset.correct ===
                "true";


            option.classList.remove(
                "correct",
                "wrong"
            );


            option.classList.add(
                isCorrect
                    ? "correct"
                    : "wrong"
            );


            showToast(
                isCorrect
                    ? "Correct answer! 🎉"
                    : "Not quite. Try again."
            );

        }
    );

}


/* ============================================================
   16. PLANNER
   ============================================================ */

let plannerDate =
    getToday();


function setupPlanner() {

    document
        .querySelectorAll(
            "[data-planner-prev]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    plannerDate =
                        shiftDate(
                            plannerDate,
                            -1
                        );

                    renderPlanner();

                }
            );

        });


    document
        .querySelectorAll(
            "[data-planner-next]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    plannerDate =
                        shiftDate(
                            plannerDate,
                            1
                        );

                    renderPlanner();

                }
            );

        });

}


function renderPlanner() {

    renderTasks();

    updatePlannerDate();

    updateDailyProgress();

}


function updatePlannerDate() {

    const elements =
        document.querySelectorAll(
            "[data-planner-date]"
        );


    elements.forEach(element => {

        element.textContent =
            formatReadableDate(
                plannerDate
            );

    });

}


function updateDailyProgress() {

    const tasks =
        appData.tasks.filter(
            task =>
                task.date ===
                getPlannerDate()
        );


    const completed =
        tasks.filter(
            task =>
                task.completed
        ).length;


    const percentage =
        tasks.length
            ? Math.round(
                (completed /
                    tasks.length) *
                100
            )
            : 0;


    const fill =
        document.querySelector(
            ".large-progress-fill"
        );


    if (fill) {

        fill.style.width =
            `${percentage}%`;

    }


    const label =
        document.querySelector(
            "[data-daily-progress]"
        );


    if (label) {

        label.textContent =
            `${percentage}%`;

    }

}


/* ============================================================
   17. ANALYTICS
   ============================================================ */

function renderAnalytics() {

    const totalTasks =
        appData.tasks.length;


    const completedTasks =
        appData.tasks.filter(
            task =>
                task.completed
        ).length;


    const totalMinutes =
        appData.tasks
            .filter(
                task =>
                    task.completed
            )
            .reduce(
                (sum, task) =>
                    sum +
                    Number(
                        task.duration || 0
                    ),
                0
            );


    const average =
        totalTasks
            ? Math.round(
                (completedTasks /
                    totalTasks) *
                100
            )
            : 0;


    setText(
        "[data-analytics-tasks]",
        totalTasks
    );


    setText(
        "[data-analytics-completed]",
        completedTasks
    );


    setText(
        "[data-analytics-minutes]",
        totalMinutes
    );


    setText(
        "[data-analytics-average]",
        `${average}%`
    );


    renderSubjectAnalytics();

}


function renderSubjectAnalytics() {

    const container =
        document.querySelector(
            ".subject-progress-list"
        );


    if (!container) return;


    if (appData.subjects.length === 0) {

        container.innerHTML =
            emptyHTML(
                "📊",
                "No analytics yet",
                "Add subjects and complete study tasks."
            );

        return;

    }


    container.innerHTML =
        appData.subjects
            .map(
                subject => `

                    <div class="subject-progress-row">

                        <span>
                            ${escapeHTML(
                                subject.name
                            )}
                        </span>

                        <div class="progress-track">

                            <div
                                class="progress-fill"
                                style="width:${
                                    clamp(
                                        subject.progress || 0,
                                        0,
                                        100
                                    )
                                }%">
                            </div>

                        </div>

                        <strong>
                            ${
                                clamp(
                                    subject.progress || 0,
                                    0,
                                    100
                                )
                            }%
                        </strong>

                    </div>

                `
            )
            .join("");

}


/* ============================================================
   18. EXAM MODE
   ============================================================ */

function openExamModal() {

    const modal =
        document.getElementById(
            "examModal"
        );


    if (!modal) {

        showToast(
            "Exam modal not found."
        );

        return;

    }


    populateSubjectSelects();

    modal.hidden = false;

}


function handleExamSubmit(event) {

    event.preventDefault();

    const form = event.target;


    const name =
        getValue(form, "examName") ||
        getValue(form, "name");


    const date =
        getValue(form, "examDate") ||
        getValue(form, "date");


    if (!name.trim()) {

        showToast(
            "Enter an exam name."
        );

        return;

    }


    if (!date) {

        showToast(
            "Select the exam date."
        );

        return;

    }


    const exam = {

        id:
            createId("exam"),

        name:
            name.trim(),

        date,

        createdAt:
            new Date().toISOString(),

        completed:
            false,

        tasks: []

    };


    appData.exams.push(exam);

    currentExamId =
        exam.id;


    saveData();

    closeModal("examModal");

    generateExamTasks(exam.id);

    renderAll();

    showToast(
        "Exam created successfully."
    );

}


function generateExamTasks(examId) {

    const exam =
        appData.exams.find(
            item =>
                item.id === examId
        );


    if (!exam) return;


    const defaultTasks = [

        {
            title:
                "Review important concepts",
            priority:
                "high",
            duration:
                45
        },

        {
            title:
                "Practice previous questions",
            priority:
                "critical",
            duration:
                60
        },

        {
            title:
                "Revise difficult topics",
            priority:
                "high",
            duration:
                45
        },

        {
            title:
                "Take a self-test",
            priority:
                "medium",
            duration:
                30
        },

        {
            title:
                "Final revision",
            priority:
                "medium",
            duration:
                30
        }

    ];


    exam.tasks =
        defaultTasks.map(
            task => ({

                id:
                    createId("examtask"),

                title:
                    task.title,

                priority:
                    task.priority,

                duration:
                    task.duration,

                completed:
                    false

            })
        );


    saveData();

}


function renderExams() {

    const container =
        document.querySelector(
            ".exam-section"
        );


    if (!container) return;


    if (appData.exams.length === 0) {

        renderExamEmptyState();

        return;

    }


    const exam =
        currentExamId
            ? appData.exams.find(
                item =>
                    item.id ===
                    currentExamId
            )
            : appData.exams[0];


    if (!exam) return;


    currentExamId =
        exam.id;


    renderActiveExam(exam);

    startExamCountdown(exam);

}


function renderActiveExam(exam) {

    const card =
        document.querySelector(
            ".active-exam"
        );


    if (!card) return;


    card.innerHTML = `

        <div class="exam-card">

            <div class="exam-card-left">

                <span>
                    UPCOMING EXAM
                </span>

                <h2>
                    ${escapeHTML(exam.name)}
                </h2>

                <p>
                    ${formatReadableDate(exam.date)}
                </p>

            </div>

            <div class="exam-countdown">

                <strong
                    data-exam-days>
                    --
                </strong>

                <span>
                    DAYS
                </span>

            </div>

        </div>

        <div class="exam-tasks">

            ${
                exam.tasks
                    .map(
                        task =>
                            examTaskHTML(
                                task,
                                exam.id
                            )
                    )
                    .join("")
            }

        </div>

    `;


    card
        .querySelectorAll(
            "[data-exam-task]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    toggleExamTask(
                        exam.id,
                        button.dataset.examTask
                    );

                }
            );

        });

}


function examTaskHTML(task, examId) {

    return `

        <div
            class="exam-task-card ${
                task.completed
                    ? "completed"
                    : ""
            }">

            <button
                class="exam-task-check"
                data-exam-task="${task.id}">

                ${
                    task.completed
                        ? "✓"
                        : ""
                }

            </button>

            <div class="exam-task-main">

                <div class="exam-task-title">

                    <h3>
                        ${escapeHTML(task.title)}
                    </h3>

                    <span
                        class="exam-priority ${
                            task.priority
                        }">

                        ${task.priority}

                    </span>

                </div>

                <p>
                    Prepare this topic before your exam.
                </p>

                <div class="exam-task-meta">

                    <span>
                        ⏱ ${task.duration} min
                    </span>

                </div>

            </div>

        </div>

    `;

}


function toggleExamTask(
    examId,
    taskId
) {

    const exam =
        appData.exams.find(
            item =>
                item.id === examId
        );


    if (!exam) return;


    const task =
        exam.tasks.find(
            item =>
                item.id === taskId
        );


    if (!task) return;


    task.completed =
        !task.completed;


    saveData();

    renderExams();

}


function renderExamEmptyState() {

    const section =
        document.querySelector(
            ".exam-section"
        );


    if (!section) return;


    section.innerHTML = `

        <div class="exam-empty">

            <div>🎓</div>

            <h3>
                No exams added
            </h3>

            <p>
                Add an exam to automatically create a preparation plan.
            </p>

            <br>

            <button
                class="primary-btn"
                id="emptyExamButton">

                + Add Exam

            </button>

        </div>

    `;


    document
        .getElementById(
            "emptyExamButton"
        )
        ?.addEventListener(
            "click",
            openExamModal
        );

}


/* ============================================================
   19. EXAM COUNTDOWN
   ============================================================ */

function startExamCountdown(exam) {

    clearInterval(
        examTimerInterval
    );


    const update = () => {

        const examDate =
            new Date(
                `${exam.date}T00:00:00`
            );


        const now =
            new Date();


        const difference =
            examDate.getTime() -
            now.getTime();


        const days =
            Math.max(
                0,
                Math.ceil(
                    difference /
                    (1000 * 60 * 60 * 24)
                )
            );


        document
            .querySelectorAll(
                "[data-exam-days]"
            )
            .forEach(element => {

                element.textContent =
                    days;

            });

    };


    update();


    examTimerInterval =
        setInterval(
            update,
            60000
        );

}


/* ============================================================
   20. MODALS
   ============================================================ */

function setupModals() {

    document
        .querySelectorAll(
            ".modal-close"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const modal =
                        button.closest(
                            ".modal-overlay"
                        );


                    if (modal) {

                        modal.hidden = true;

                    }

                }
            );

        });


    document
        .querySelectorAll(
            ".modal-overlay"
        )
        .forEach(overlay => {

            overlay.addEventListener(
                "click",
                event => {

                    if (
                        event.target ===
                        overlay
                    ) {

                        overlay.hidden =
                            true;

                    }

                }
            );

        });


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !==
                "Escape"
            ) return;


            document
                .querySelectorAll(
                    ".modal-overlay:not([hidden])"
                )
                .forEach(modal => {

                    modal.hidden =
                        true;

                });

        }
    );

}


function closeModal(id) {

    const modal =
        document.getElementById(id);

    if (modal) {

        modal.hidden = true;

    }

}


/* ============================================================
   21. SIDEBAR MOBILE
   ============================================================ */

function toggleSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );


    if (sidebar) {

        sidebar.classList.toggle(
            "open"
        );

    }

}


function closeSidebar() {

    const sidebar =
        document.querySelector(
            ".sidebar"
        );


    if (
        sidebar &&
        window.innerWidth <= 760
    ) {

        sidebar.classList.remove(
            "open"
        );

    }

}


/* ============================================================
   22. GLOBAL EVENTS
   ============================================================ */

function setupGlobalEvents() {

    document.addEventListener(
        "click",
        event => {

            const studyButton =
                event.target.closest(
                    "[data-subject-study]"
                );


            if (studyButton) {

                const subject =
                    findSubject(
                        studyButton.dataset
                            .subjectStudy
                    );


                if (subject) {

                    createQuickStudyTask(
                        subject
                    );

                }

            }


            const todayButton =
                event.target.closest(
                    "[data-action='today']"
                );


            if (todayButton) {

                plannerDate =
                    getToday();

                renderPlanner();

            }

        }
    );


    const search =
        document.getElementById(
            "materialSearch"
        );


    if (search) {

        search.addEventListener(
            "input",
            renderMaterials
        );

    }

}


/* ============================================================
   23. QUICK STUDY TASK
   ============================================================ */

function createQuickStudyTask(subject) {

    const task = {

        id:
            createId("task"),

        title:
            `Study ${subject.name}`,

        subjectId:
            subject.id,

        duration:
            30,

        completed:
            false,

        date:
            getToday(),

        createdAt:
            new Date().toISOString()

    };


    appData.tasks.push(task);

    saveData();

    renderAll();

    showToast(
        `30-minute ${subject.name} session added.`
    );

}


/* ============================================================
   24. SUBJECT PROGRESS
   ============================================================ */

function recalculateSubjectProgress(
    subjectId
) {

    const subject =
        findSubject(subjectId);


    if (!subject) return;


    const subjectTasks =
        appData.tasks.filter(
            task =>
                task.subjectId ===
                subjectId
        );


    if (subjectTasks.length === 0) {

        subject.progress = 0;

        return;

    }


    const completed =
        subjectTasks.filter(
            task =>
                task.completed
        ).length;


    subject.progress =
        Math.round(
            (completed /
                subjectTasks.length) *
            100
        );

}


/* ============================================================
   25. DASHBOARD
   ============================================================ */

function renderDashboard() {

    const totalSubjects =
        appData.subjects.length;


    const totalTasks =
        appData.tasks.length;


    const completedTasks =
        appData.tasks.filter(
            task =>
                task.completed
        ).length;


    const totalMinutes =
        appData.tasks
            .filter(
                task =>
                    task.completed
            )
            .reduce(
                (sum, task) =>
                    sum +
                    Number(
                        task.duration || 0
                    ),
                0
            );


    setText(
        "[data-total-subjects]",
        totalSubjects
    );


    setText(
        "[data-total-tasks]",
        totalTasks
    );


    setText(
        "[data-completed-tasks]",
        completedTasks
    );


    setText(
        "[data-study-minutes]",
        totalMinutes
    );


    const percentage =
        totalTasks
            ? Math.round(
                (completedTasks /
                    totalTasks) *
                100
            )
            : 0;


    const circle =
        document.querySelector(
            ".progress-circle"
        );


    if (circle) {

        circle.style.background =
            `conic-gradient(
                #111315 ${percentage * 3.6}deg,
                #eceef1 ${percentage * 3.6}deg
            )`;

    }


    const circleText =
        circle?.querySelector(
            "strong"
        );


    if (circleText) {

        circleText.textContent =
            `${percentage}%`;

    }

}


/* ============================================================
   26. USERNAME
   ============================================================ */

function renderUsername() {

    const username =
        appData.settings.username ||
        "Student";


    document
        .querySelectorAll(
            "[data-username]"
        )
        .forEach(element => {

            element.textContent =
                username;

        });

}


/* ============================================================
   27. RENDER ALL
   ============================================================ */

function renderAll() {

    appData.subjects.forEach(
        subject =>
            recalculateSubjectProgress(
                subject.id
            )
    );


    saveData();


    renderDashboard();

    renderUsername();

    renderSubjects();

    renderTasks();

    renderMaterials();

    renderPlanner();

    renderAnalytics();

    renderExams();

}


/* ============================================================
   28. EXPORT DATA
   ============================================================ */

function exportData() {

    const data =
        JSON.stringify(
            appData,
            null,
            2
        );


    const blob =
        new Blob(
            [data],
            {
                type:
                    "application/json"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;

    link.download =
        "studypilot-backup.json";


    document.body.appendChild(
        link
    );


    link.click();

    link.remove();


    URL.revokeObjectURL(
        url
    );


    showToast(
        "StudyPilot backup exported."
    );

}


/* ============================================================
   29. RESET APPLICATION
   ============================================================ */

function resetApplication() {

    const confirmed =
        confirm(
            "This will permanently delete your StudyPilot data. Continue?"
        );


    if (!confirmed) return;


    appData =
        structuredClone(
            defaultData
        );


    saveData();

    renderAll();

    showToast(
        "StudyPilot has been reset."
    );

}


/* ============================================================
   30. SELECT SUBJECT
   ============================================================ */

function populateSubjectSelects() {

    const selects =
        document.querySelectorAll(
            "select[name='subjectId'], " +
            "select[name='taskSubject'], " +
            "#subjectSelect, " +
            "#taskSubject"
        );


    selects.forEach(select => {

        const current =
            select.value;


        select.innerHTML =
            `<option value="">
                Select subject
            </option>`;


        appData.subjects.forEach(
            subject => {

                const option =
                    document.createElement(
                        "option"
                    );


                option.value =
                    subject.id;


                option.textContent =
                    subject.name;


                select.appendChild(
                    option
                );

            }
        );


        if (current) {

            select.value =
                current;

        }

    });

}


function getSelectedSubjectId() {

    const select =
        document.querySelector(
            "#subjectSelect"
        );


    return select?.value || null;

}


/* ============================================================
   31. HELPER FUNCTIONS
   ============================================================ */

function findSubject(id) {

    return appData.subjects.find(
        subject =>
            subject.id === id
    );

}


function createId(prefix) {

    return (
        prefix +
        "_" +
        Date.now() +
        "_" +
        Math.random()
            .toString(36)
            .slice(2, 8)
    );

}


function getValue(form, name) {

    const element =
        form.elements[name];


    return element
        ? element.value
        : "";

}


function setText(
    selector,
    value
) {

    document
        .querySelectorAll(selector)
        .forEach(element => {

            element.textContent =
                value;

        });

}


function clamp(
    value,
    min,
    max
) {

    return Math.min(
        Math.max(
            Number(value) || 0,
            min
        ),
        max
    );

}


function getInitials(name) {

    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(
            word =>
                word[0]
                    .toUpperCase()
        )
        .join("");

}


function generateSubjectCode(name) {

    return name
        .split(/\s+/)
        .filter(Boolean)
        .map(
            word =>
                word[0]
                    .toUpperCase()
        )
        .join("")
        .slice(0, 5);

}


function getToday() {

    const date =
        new Date();


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

}


function getPlannerDate() {

    return plannerDate;

}


function shiftDate(
    dateString,
    amount
) {

    const date =
        new Date(
            `${dateString}T00:00:00`
        );


    date.setDate(
        date.getDate() +
        amount
    );


    return formatDateInput(
        date
    );

}


function formatDateInput(date) {

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

}


function formatReadableDate(
    dateString
) {

    if (!dateString) {

        return "";

    }


    const date =
        new Date(
            `${dateString}T00:00:00`
        );


    return date.toLocaleDateString(
        undefined,
        {
            day:
                "numeric",

            month:
                "short",

            year:
                "numeric"
        }
    );

}


function formatFileSize(bytes) {

    if (!bytes) {

        return "0 KB";

    }


    const units =
        [
            "B",
            "KB",
            "MB",
            "GB"
        ];


    let size =
        bytes;


    let index =
        0;


    while (
        size >= 1024 &&
        index <
            units.length - 1
    ) {

        size /=
            1024;

        index++;

    }


    return `${size.toFixed(
        index === 0 ? 0 : 1
    )} ${units[index]}`;

}


function emptyHTML(
    icon,
    title,
    description
) {

    return `

        <div class="empty-state">

            <div>
                ${icon}
            </div>

            <strong>
                ${escapeHTML(title)}
            </strong>

            <p>
                ${escapeHTML(description)}
            </p>

        </div>

    `;

}


function escapeHTML(value) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* ============================================================
   32. DEMO AI GENERATOR
   ============================================================ */

function generateDemoSummary(
    fileName
) {

    const cleanName =
        fileName
            .replace(
                /\.pdf$/i,
                ""
            )
            .replace(
                /[_-]/g,
                " "
            );


    return `
        AI-generated study material for
        ${cleanName}.
        The material is organised into
        important concepts, revision topics,
        practice questions and flashcards.
    `;

}


function generateDemoTopics() {

    return [

        "Understand the fundamental concepts",

        "Learn important definitions and terminology",

        "Study the major principles and components",

        "Review important examples and applications",

        "Revise frequently asked concepts",

        "Practice problem-solving techniques"

    ];

}


function generateDemoMCQs() {

    return [

        {

            question:
                "Which approach is most effective for active learning?",

            options: [

                "Reading repeatedly",

                "Testing yourself",

                "Avoiding revision",

                "Studying without breaks"

            ],

            answer:
                1

        },


        {

            question:
                "What is the main purpose of revision?",

            options: [

                "Increase workload",

                "Improve retention",

                "Avoid understanding",

                "Skip practice"

            ],

            answer:
                1

        },


        {

            question:
                "Which method helps identify weak areas?",

            options: [

                "Self-testing",

                "Ignoring mistakes",

                "Skipping questions",

                "Only reading notes"

            ],

            answer:
                0

        }

    ];

}


function generateDemoFlashcards() {

    return [

        {

            question:
                "What is active recall?",

            answer:
                "A learning technique where you actively retrieve information from memory."

        },


        {

            question:
                "What is spaced repetition?",

            answer:
                "Reviewing information at increasing intervals to improve long-term retention."

        },


        {

            question:
                "Why are practice questions useful?",

            answer:
                "They help test understanding and identify knowledge gaps."

        },


        {

            question:
                "What is a study plan?",

            answer:
                "A structured schedule that organizes learning tasks over a period of time."

        }

    ];

}


/* ============================================================
   33. TOAST
   ============================================================ */

let toastTimeout;


function showToast(message) {

    let toast =
        document.querySelector(
            ".toast"
        );


    if (!toast) {

        toast =
            document.createElement(
                "div"
            );

        toast.className =
            "toast";


        document.body.appendChild(
            toast
        );

    }


    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimeout
    );


    toastTimeout =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            2500
        );

}


/* ============================================================
   34. KEYBOARD SHORTCUTS
   ============================================================ */

document.addEventListener(
    "keydown",
    event => {

        if (
            event.ctrlKey &&
            event.key.toLowerCase() ===
                "k"
        ) {

            event.preventDefault();


            const search =
                document.querySelector(
                    "#materialSearch"
                );


            if (search) {

                search.focus();

            }

        }


        if (
            event.ctrlKey &&
            event.key.toLowerCase() ===
                "n"
        ) {

            event.preventDefault();

            openTaskModal();

        }

    }
);


/* ============================================================
   35. WINDOW CLEANUP
   ============================================================ */

window.addEventListener(
    "beforeunload",
    () => {

        saveData();

        clearInterval(
            examTimerInterval
        );

    }
);


/* ============================================================
   END OF STUDYPILOT JAVASCRIPT
   PHASE 1 → PHASE 13
   ============================================================ */