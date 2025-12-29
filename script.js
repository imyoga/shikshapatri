// Book Pagination System for Shikshapatri
class BookPagination {
  constructor() {
    this.currentPage = 1;
    this.paragraphsPerPage = 5;
    this.totalParagraphs = 0;
    this.totalPages = 0;
    this.paragraphs = [];
    
    // Timer tracking
    this.startTime = null;
    this.pageStartTime = null;
    this.pageTimes = []; // Array to store time spent on each page in seconds
    this.elapsedTimerInterval = null;
    this.isReadingComplete = false;
    
    // Sorting state for modal table
    this.sortColumn = 'page'; // 'page' or 'time'
    this.sortDirection = 'asc'; // 'asc' or 'desc'
    
    this.init();
  }

  init() {
    // Wait for DOM to be fully loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }

  setup() {
    // Get all paragraphs from the original content
    const originalContent = document.querySelector('.leftright-spacing');
    this.paragraphs = Array.from(originalContent.querySelectorAll('p')).filter(p => p.textContent.trim());
    this.totalParagraphs = this.paragraphs.length;
    this.totalPages = Math.ceil(this.totalParagraphs / this.paragraphsPerPage);

    // Initialize page times array with zeros
    this.pageTimes = new Array(this.totalPages).fill(0);

    // Transform the HTML structure
    this.transformHTML();
    
    // Create pages
    this.createPages();
    
    // Setup navigation
    this.setupNavigation();
    
    // Setup keyboard controls
    this.setupKeyboardControls();
    
    // Start the timer
    this.startTimer();
    
    // Create elapsed time indicator
    this.createElapsedIndicator();
    
    // Create results modal
    this.createResultsModal();
    
    // Show initial page
    this.showPage(1);
    
    // Show keyboard hint initially
    this.showKeyboardHint();
  }

  transformHTML() {
    const body = document.body;
    
    // Create new book structure
    const bookContainer = document.createElement('div');
    bookContainer.className = 'book-container';
    
    bookContainer.innerHTML = `
      <div class="progress-bar"></div>
      <div class="book-content">
        <div id="pages-container"></div>
      </div>
      <div class="book-navigation">
        <div class="page-info">
          <span class="page-indicator">Page <span id="current-page">1</span> of <span id="total-pages">${this.totalPages}</span></span>
          <span class="total-pages">${this.totalParagraphs} શ્લોક</span>
        </div>
        <div class="nav-buttons">
          <button id="prev-btn" class="nav-btn">
            <span>←</span> પાછળ
          </button>
          <button id="next-btn" class="nav-btn">
            આગળ <span>→</span>
          </button>
          <button id="finish-btn" class="nav-btn finish-btn" style="display: none;">
            ✓ Finish Reading
          </button>
        </div>
      </div>
    `;

    // Create keyboard hint
    const keyboardHint = document.createElement('div');
    keyboardHint.className = 'keyboard-hint';
    keyboardHint.innerHTML = `
      <div>Use <kbd>←</kbd> <kbd>→</kbd> arrow keys to navigate pages</div>
    `;

    // Replace body content
    body.innerHTML = '';
    body.appendChild(bookContainer);
    body.appendChild(keyboardHint);
  }

  createPages() {
    const pagesContainer = document.getElementById('pages-container');
    
    for (let i = 0; i < this.totalPages; i++) {
      const page = document.createElement('div');
      page.className = 'page';
      page.id = `page-${i + 1}`;
      
      const startIndex = i * this.paragraphsPerPage;
      const endIndex = Math.min(startIndex + this.paragraphsPerPage, this.totalParagraphs);
      
      for (let j = startIndex; j < endIndex; j++) {
        const paragraph = this.paragraphs[j].cloneNode(true);
        page.appendChild(paragraph);
      }
      
      pagesContainer.appendChild(page);
    }
  }

  setupNavigation() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const finishBtn = document.getElementById('finish-btn');
    
    prevBtn.addEventListener('click', () => this.previousPage());
    nextBtn.addEventListener('click', () => this.nextPage());
    finishBtn.addEventListener('click', () => this.finishReading());
    
    this.updateNavigationButtons();
  }

  setupKeyboardControls() {
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case 'ArrowRight':
        case ' ': // Spacebar
          e.preventDefault();
          this.nextPage();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.previousPage();
          break;
        case 'Home':
          e.preventDefault();
          this.showPage(1);
          break;
        case 'End':
          e.preventDefault();
          this.showPage(this.totalPages);
          break;
      }
    });
  }

  showPage(pageNumber) {
    if (pageNumber < 1 || pageNumber > this.totalPages) return;
    
    // Record time spent on the previous page
    if (this.pageStartTime !== null && this.currentPage >= 1) {
      const timeSpent = (Date.now() - this.pageStartTime) / 1000;
      this.pageTimes[this.currentPage - 1] += timeSpent;
    }
    
    // Start timing the new page
    this.pageStartTime = Date.now();
    
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show current page
    const currentPageElement = document.getElementById(`page-${pageNumber}`);
    if (currentPageElement) {
      currentPageElement.classList.add('active');
    }
    
    // Update current page
    this.currentPage = pageNumber;
    
    // Update UI
    this.updatePageInfo();
    this.updateNavigationButtons();
    this.updateProgressBar();
    
    // Scroll to top
    document.querySelector('.book-content').scrollTop = 0;
    
    // Hide keyboard hint after first navigation
    if (pageNumber > 1) {
      this.hideKeyboardHint();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.showPage(this.currentPage + 1);
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.showPage(this.currentPage - 1);
    }
  }

  updatePageInfo() {
    const currentPageSpan = document.getElementById('current-page');
    if (currentPageSpan) {
      currentPageSpan.textContent = this.currentPage;
    }
  }

  updateNavigationButtons() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const finishBtn = document.getElementById('finish-btn');
    
    if (prevBtn) {
      prevBtn.disabled = this.currentPage === 1;
    }
    
    if (nextBtn) {
      nextBtn.disabled = this.currentPage === this.totalPages;
      // Hide next button on last page, show finish button instead
      nextBtn.style.display = this.currentPage === this.totalPages ? 'none' : 'flex';
    }
    
    if (finishBtn) {
      finishBtn.style.display = this.currentPage === this.totalPages ? 'flex' : 'none';
    }
  }

  updateProgressBar() {
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
      const progress = (this.currentPage / this.totalPages) * 100;
      progressBar.style.width = `${progress}%`;
    }
  }


  showKeyboardHint() {
    const hint = document.querySelector('.keyboard-hint');
    if (hint) {
      hint.classList.add('show');
      
      // Auto-hide after 3 seconds
      setTimeout(() => {
        this.hideKeyboardHint();
      }, 3000);
    }
  }

  hideKeyboardHint() {
    const hint = document.querySelector('.keyboard-hint');
    if (hint) {
      hint.classList.remove('show');
    }
  }

  // Timer methods
  startTimer() {
    this.startTime = Date.now();
    this.pageStartTime = Date.now();
    
    // Update elapsed time indicator every second
    this.elapsedTimerInterval = setInterval(() => {
      this.updateElapsedTime();
    }, 1000);
  }

  createElapsedIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'elapsed-indicator';
    indicator.innerHTML = `
      <div class="elapsed-icon">ⓘ</div>
      <div class="elapsed-tooltip">
        <span class="elapsed-label">Elapsed:</span>
        <span class="elapsed-time" id="elapsed-time">0m 0s</span>
      </div>
    `;
    document.body.appendChild(indicator);
  }

  updateElapsedTime() {
    if (this.isReadingComplete || !this.startTime) return;
    
    const elapsed = (Date.now() - this.startTime) / 1000;
    const elapsedElement = document.getElementById('elapsed-time');
    if (elapsedElement) {
      elapsedElement.textContent = this.formatTime(elapsed);
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    if (mins > 0) {
      return `${mins}m ${parseFloat(secs).toFixed(0)}s`;
    }
    return `${parseFloat(secs).toFixed(2)}s`;
  }

  formatTimeDetailed(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  }

  createResultsModal() {
    const modal = document.createElement('div');
    modal.className = 'results-modal';
    modal.id = 'results-modal';
    modal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content">
        <button class="modal-close" id="modal-close">&times;</button>
        <h2 class="modal-title">📖 Reading Complete!</h2>
        <div class="stats-container">
          <div class="stat-item">
            <span class="stat-label">Total Reading Time</span>
            <span class="stat-value" id="total-time">--</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Average Time per Page</span>
            <span class="stat-value" id="avg-time">--</span>
          </div>
        </div>
        <div class="table-container">
          <table class="results-table" id="results-table">
            <thead>
              <tr>
                <th class="sortable" data-column="page">
                  Page <span class="sort-icon">↕</span>
                </th>
                <th class="sortable" data-column="time">
                  Time (seconds) <span class="sort-icon">↕</span>
                </th>
              </tr>
            </thead>
            <tbody id="results-tbody">
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    // Setup modal event listeners
    const closeBtn = document.getElementById('modal-close');
    const overlay = modal.querySelector('.modal-overlay');
    
    closeBtn.addEventListener('click', () => this.closeResultsModal());
    overlay.addEventListener('click', () => this.closeResultsModal());

    // Setup sortable headers
    const headers = modal.querySelectorAll('.sortable');
    headers.forEach(header => {
      header.addEventListener('click', () => {
        const column = header.dataset.column;
        this.sortTable(column);
      });
    });
  }

  finishReading() {
    // Record time spent on the last page
    if (this.pageStartTime !== null) {
      const timeSpent = (Date.now() - this.pageStartTime) / 1000;
      this.pageTimes[this.currentPage - 1] += timeSpent;
    }
    
    // Stop the elapsed timer
    this.isReadingComplete = true;
    if (this.elapsedTimerInterval) {
      clearInterval(this.elapsedTimerInterval);
    }
    
    // Open the results modal
    this.openResultsModal();
  }

  openResultsModal() {
    const modal = document.getElementById('results-modal');
    if (!modal) return;

    // Calculate total time
    const totalTime = this.pageTimes.reduce((sum, time) => sum + time, 0);
    const avgTime = totalTime / this.totalPages;

    // Update stats
    document.getElementById('total-time').textContent = this.formatTimeDetailed(totalTime);
    document.getElementById('avg-time').textContent = avgTime.toFixed(2) + 's';

    // Reset sort state and render table
    this.sortColumn = 'page';
    this.sortDirection = 'asc';
    this.renderResultsTable();

    // Show modal
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  closeResultsModal() {
    const modal = document.getElementById('results-modal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  renderResultsTable() {
    const tbody = document.getElementById('results-tbody');
    if (!tbody) return;

    // Create data array for sorting
    let data = this.pageTimes.map((time, index) => ({
      page: index + 1,
      time: time
    }));

    // Sort data
    data.sort((a, b) => {
      const aVal = a[this.sortColumn];
      const bVal = b[this.sortColumn];
      if (this.sortDirection === 'asc') {
        return aVal - bVal;
      } else {
        return bVal - aVal;
      }
    });

    // Update sort icons
    const headers = document.querySelectorAll('.sortable');
    headers.forEach(header => {
      const icon = header.querySelector('.sort-icon');
      const column = header.dataset.column;
      if (column === this.sortColumn) {
        icon.textContent = this.sortDirection === 'asc' ? '↑' : '↓';
        header.classList.add('active');
      } else {
        icon.textContent = '↕';
        header.classList.remove('active');
      }
    });

    // Render rows
    tbody.innerHTML = data.map(row => `
      <tr>
        <td>${row.page}</td>
        <td>${row.time.toFixed(2)}</td>
      </tr>
    `).join('');
  }

  sortTable(column) {
    if (this.sortColumn === column) {
      // Toggle direction
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // New column, start with ascending
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.renderResultsTable();
  }

  // Public methods for external access
  goToPage(pageNumber) {
    this.showPage(pageNumber);
  }

  getCurrentPage() {
    return this.currentPage;
  }

  getTotalPages() {
    return this.totalPages;
  }

  getPageTimes() {
    return this.pageTimes;
  }

  getTotalReadingTime() {
    return this.pageTimes.reduce((sum, time) => sum + time, 0);
  }
}

// Initialize the book pagination system
const shikshapatriBook = new BookPagination();

// Expose to global scope for debugging/external access
window.shikshapatriBook = shikshapatriBook;
