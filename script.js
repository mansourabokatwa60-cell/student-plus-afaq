const STORAGE_KEYS = {
  ideas: "student_plus_afaq_ideas_v2",
  polls: "student_plus_afaq_polls_v2",
  activePoll: "student_plus_afaq_active_poll_v2",
  votedPolls: "student_plus_afaq_voted_polls_v2",
  activePage: "student_plus_afaq_active_page_v2"
};

const defaultIdeas = [
  {
    id: 1,
    category: "أكاديمي وورش",
    title: "تنظيم جلسات مراجعة قبل الامتحانات النصفية",
    details: "تخصيص ساعات مراجعة جماعية للمواد الأساسية بإشراف الطلبة المتفوقين وممثلي الدفعات لتسهيل الفهم وتبادل الملاحظات.",
    author: "طالب • سنة ثانية",
    likes: 0,
    liked: false
  },
  {
    id: 2,
    category: "أنشطة وبطولات",
    title: "بطولة برمجة ومسابقات تقنية بين فرق الكلية",
    details: "إقامة مسابقة لحل المشكلات البرمجية وتطوير المشاريع الطلابية لتشجيع روح التنافس والعمل الجماعي.",
    author: "مبادرة طلابية",
    likes: 0,
    liked: false
  },
  {
    id: 3,
    category: "خدمات ومرافق",
    title: "توفير ركن شحن واستراحة للطلبة بين المحاضرات",
    details: "تجهيز مساحة مريحة بمقابس شحن ومقاعد مناسبة للمذاكرة والانتظار بين المحاضرات داخل الكلية.",
    author: "مجهول",
    likes: 0,
    liked: false
  },
  {
    id: 4,
    category: "مبادرات طلابية",
    title: "سلسلة لقاءات تعريفية بالمشاريع والتخصصات",
    details: "تنظيم لقاءات تجمع طلبة السنوات المتقدمة والخريجين مع الطلبة الجدد لعرض التجارب والمشاريع العملية.",
    author: "فريق آفاق",
    likes: 0,
    liked: false
  }
];

const defaultPolls = [
  {
    id: "poll_1",
    question: "ما أكثر نشاط تفضل أن يركّز عليه اتحاد الطلبة خلال الفترة القادمة؟",
    options: [
      { id: "opt_1", label: "ورش عمل تقنية وتدريبية عملية", votes: 0 },
      { id: "opt_2", label: "بطولات رياضية ومسابقات طلابية", votes: 0 },
      { id: "opt_3", label: "جلسات مراجعة ودعم أكاديمي", votes: 0 },
      { id: "opt_4", label: "ملتقيات تعريفية وتوجيه مهني", votes: 0 }
    ]
  },
  {
    id: "poll_2",
    question: "ما أفضل وقت لإقامة الأنشطة والفعاليات الطلابية داخل الكلية؟",
    options: [
      { id: "opt_1", label: "بعد المحاضرات مباشرة", votes: 0 },
      { id: "opt_2", label: "خلال فترة الاستراحة بين المحاضرات", votes: 0 },
      { id: "opt_3", label: "يوم محدد مسبقاً دون تعارض مع المحاضرات", votes: 0 }
    ]
  },
  {
    id: "poll_3",
    question: "كيف تقيّم فكرة إشراك الطلبة في اقتراح المواضيع والمبادرات؟",
    options: [
      { id: "opt_1", label: "ممتازة جداً وتعبّر عن صوت الطالب", votes: 0 },
      { id: "opt_2", label: "جيدة وتحتاج استمرارية", votes: 0 },
      { id: "opt_3", label: "بحاجة إلى تطوير آلية المتابعة", votes: 0 }
    ]
  }
];

function cloneData(data) {
  return JSON.parse(JSON.stringify(data));
}

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return cloneData(fallback);
    const parsed = JSON.parse(raw);
    return Array.isArray(fallback) && (!Array.isArray(parsed) || parsed.length === 0)
      ? cloneData(fallback)
      : parsed;
  } catch {
    return cloneData(fallback);
  }
}

function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // تجاهل في حال تعذر التخزين المحلي
  }
}

let ideas = loadState(STORAGE_KEYS.ideas, defaultIdeas);
let polls = loadState(STORAGE_KEYS.polls, defaultPolls);
let activePollId = localStorage.getItem(STORAGE_KEYS.activePoll) || polls[0].id;
let votedPolls = loadState(STORAGE_KEYS.votedPolls, []);
let activePage = localStorage.getItem(STORAGE_KEYS.activePage) || "home";
let selectedOptionId = null;

// عناصر الصفحات والتنقل
const pageViews = document.querySelectorAll(".page-view");
const navButtons = document.querySelectorAll(".nav-btn[data-page]");
const pageJumpButtons = document.querySelectorAll("[data-go-page]");
const brandLink = document.querySelector(".brand[data-page]");

// عناصر البيانات والاستطلاعات
const statVotesEl = document.getElementById("stat-votes");
const statIdeasEl = document.getElementById("stat-ideas");
const suggestionForm = document.getElementById("suggestion-form");
const formFeedbackEl = document.getElementById("form-feedback");
const ideasListEl = document.getElementById("ideas-list");

const toggleAdminBtn = document.getElementById("toggle-admin-btn");
const adminPanelEl = document.getElementById("admin-panel");
const pollSwitcherEl = document.getElementById("poll-switcher");
const resetPollBtn = document.getElementById("reset-poll-btn");
const pollQuestionEl = document.getElementById("poll-question");
const pollFormEl = document.getElementById("poll-form");
const voteBtn = document.getElementById("vote-btn");
const pollStatusEl = document.getElementById("poll-status");

function setActivePage(pageId) {
  const targetView = document.getElementById(`page-${pageId}`);
  if (!targetView) return;

  activePage = pageId;
  saveState(STORAGE_KEYS.activePage, activePage);

  pageViews.forEach((view) => {
    view.classList.toggle("active", view.id === `page-${pageId}`);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-page") === pageId);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActivePage(btn.getAttribute("data-page"));
  });
});

pageJumpButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActivePage(btn.getAttribute("data-go-page"));
  });
});

if (brandLink) {
  brandLink.addEventListener("click", (e) => {
    e.preventDefault();
    setActivePage("home");
  });
}

function getActivePoll() {
  return polls.find((p) => p.id === activePollId) || polls[0];
}

function getTotalPollVotes() {
  return polls.reduce((sum, poll) => {
    return sum + poll.options.reduce((optSum, opt) => optSum + Number(opt.votes || 0), 0);
  }, 0);
}

function updateStats() {
  if (statVotesEl) statVotesEl.textContent = String(getTotalPollVotes());
  if (statIdeasEl) statIdeasEl.textContent = String(ideas.length);
}

function escapeHTML(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderIdeas() {
  if (!ideasListEl) return;
  ideasListEl.innerHTML = "";

  ideas.forEach((idea) => {
    const card = document.createElement("article");
    card.className = "idea-card";
    card.innerHTML = `
      <div>
        <span class="idea-tag">${escapeHTML(idea.category)}</span>
        <h4>${escapeHTML(idea.title)}</h4>
        <p>${escapeHTML(idea.details)}</p>
      </div>
      <div class="idea-footer">
        <span>بواسطة: <strong>${escapeHTML(idea.author || "مجهول")}</strong></span>
        <button type="button" class="upvote-btn ${idea.liked ? "voted" : ""}" data-id="${idea.id}">
          ▲ تأييد (${Number(idea.likes || 0)})
        </button>
      </div>
    `;
    ideasListEl.appendChild(card);
  });

  ideasListEl.querySelectorAll(".upvote-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      const target = ideas.find((item) => item.id === id);
      if (!target) return;

      if (target.liked) {
        target.liked = false;
        target.likes = Math.max(0, Number(target.likes || 0) - 1);
      } else {
        target.liked = true;
        target.likes = Number(target.likes || 0) + 1;
      }

      saveState(STORAGE_KEYS.ideas, ideas);
      renderIdeas();
      updateStats();
    });
  });
}

function renderPollSwitcher() {
  if (!pollSwitcherEl) return;
  pollSwitcherEl.innerHTML = "";

  polls.forEach((poll, idx) => {
    const option = document.createElement("option");
    option.value = poll.id;
    option.textContent = `سؤال ${idx + 1}: ${poll.question}`;
    if (poll.id === getActivePoll().id) {
      option.selected = true;
    }
    pollSwitcherEl.appendChild(option);
  });
}

function renderPoll() {
  const poll = getActivePoll();
  if (!poll || !pollQuestionEl || !pollFormEl) return;

  pollQuestionEl.textContent = poll.question;
  const totalVotes = poll.options.reduce((sum, opt) => sum + Number(opt.votes || 0), 0);
  const hasVoted = votedPolls.includes(poll.id);

  pollFormEl.innerHTML = "";

  poll.options.forEach((opt) => {
    const votes = Number(opt.votes || 0);
    const percent = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
    const isSelected = selectedOptionId === opt.id;

    const optionBox = document.createElement("div");
    optionBox.className = `poll-option ${isSelected ? "selected" : ""}`;
    optionBox.innerHTML = `
      <div class="option-top">
        <div class="option-label-wrap">
          <input
            type="radio"
            name="active_poll_option"
            value="${opt.id}"
            ${isSelected ? "checked" : ""}
            ${hasVoted ? "disabled" : ""}
          />
          <span>${escapeHTML(opt.label)}</span>
        </div>
        <span class="option-percent">${percent}% (${votes})</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${percent}%;"></div>
      </div>
    `;

    if (!hasVoted) {
      optionBox.addEventListener("click", () => {
        selectedOptionId = opt.id;
        renderPoll();
      });
    }

    pollFormEl.appendChild(optionBox);
  });

  if (voteBtn) {
    voteBtn.disabled = hasVoted;
    voteBtn.textContent = hasVoted ? "تم تسجيل صوتك في هذا الاستطلاع" : "تأكيد التصويت";
  }

  if (pollStatusEl) {
    pollStatusEl.textContent = hasVoted
      ? `شكراً لمشاركتك • إجمالي أصوات هذا السؤال: ${totalVotes}`
      : `إجمالي الأصوات الحالية لهذا السؤال: ${totalVotes}`;
  }
}

if (suggestionForm) {
  suggestionForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const categoryEl = document.getElementById("sug-category");
    const titleEl = document.getElementById("sug-title");
    const authorEl = document.getElementById("sug-author");
    const detailsEl = document.getElementById("sug-details");

    const category = categoryEl.value.trim();
    const title = titleEl.value.trim();
    const author = authorEl.value.trim() || "مجهول";
    const details = detailsEl.value.trim();

    if (!category || !title || !details) return;

    const newIdea = {
      id: Date.now(),
      category,
      title,
      details,
      author,
      likes: 0,
      liked: false
    };

    ideas.unshift(newIdea);
    saveState(STORAGE_KEYS.ideas, ideas);
    renderIdeas();
    updateStats();

    suggestionForm.reset();
    if (formFeedbackEl) {
      formFeedbackEl.textContent = "تم نشر مقترحك بنجاح ضمن قائمة الأفكار!";
      setTimeout(() => {
        formFeedbackEl.textContent = "";
      }, 3500);
    }
  });
}

if (voteBtn) {
  voteBtn.addEventListener("click", () => {
    const poll = getActivePoll();
    if (!poll || votedPolls.includes(poll.id)) return;

    if (!selectedOptionId) {
      if (pollStatusEl) {
        pollStatusEl.textContent = "يرجى اختيار خيار واحد أولاً قبل تأكيد التصويت.";
      }
      return;
    }

    const chosen = poll.options.find((opt) => opt.id === selectedOptionId);
    if (!chosen) return;

    chosen.votes = Number(chosen.votes || 0) + 1;
    votedPolls.push(poll.id);
    selectedOptionId = null;

    saveState(STORAGE_KEYS.polls, polls);
    saveState(STORAGE_KEYS.votedPolls, votedPolls);

    renderPoll();
    updateStats();
  });
}

if (toggleAdminBtn && adminPanelEl) {
  toggleAdminBtn.addEventListener("click", () => {
    const isHidden = adminPanelEl.style.display === "none" || !adminPanelEl.style.display;
    adminPanelEl.style.display = isHidden ? "block" : "none";
  });
}

if (pollSwitcherEl) {
  pollSwitcherEl.addEventListener("change", () => {
    activePollId = pollSwitcherEl.value;
    selectedOptionId = null;
    localStorage.setItem(STORAGE_KEYS.activePoll, activePollId);
    renderPoll();
  });
}

if (resetPollBtn) {
  resetPollBtn.addEventListener("click", () => {
    const poll = getActivePoll();
    if (!poll) return;

    poll.options.forEach((opt) => {
      opt.votes = 0;
    });
    votedPolls = votedPolls.filter((id) => id !== poll.id);
    selectedOptionId = null;

    saveState(STORAGE_KEYS.polls, polls);
    saveState(STORAGE_KEYS.votedPolls, votedPolls);

    renderPoll();
    updateStats();
  });
}

// تهيئة أولية
setActivePage(activePage);
renderPollSwitcher();
renderPoll();
renderIdeas();
updateStats();