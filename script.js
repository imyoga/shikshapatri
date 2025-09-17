// Book Pagination System for Shikshapatri
class BookPagination {
  constructor() {
    this.currentPage = 1;
    this.paragraphsPerPage = 5;
    this.totalParagraphs = 0;
    this.totalPages = 0;
    this.paragraphs = [];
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

    // Transform the HTML structure
    this.transformHTML();
    
    // Create pages
    this.createPages();
    
    // Setup navigation
    this.setupNavigation();
    
    // Setup keyboard controls
    this.setupKeyboardControls();
    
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
    
    prevBtn.addEventListener('click', () => this.previousPage());
    nextBtn.addEventListener('click', () => this.nextPage());
    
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
    
    if (prevBtn) {
      prevBtn.disabled = this.currentPage === 1;
    }
    
    if (nextBtn) {
      nextBtn.disabled = this.currentPage === this.totalPages;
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
}

// Initialize the book pagination system
const shikshapatriBook = new BookPagination();

// Expose to global scope for debugging/external access
window.shikshapatriBook = shikshapatriBook;
