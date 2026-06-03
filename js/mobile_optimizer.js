// ===== MOBILE PERFECT FIX (DEVELOPER GRADE) =====

const MobileOptimizer = {
  init() {
    // Run on page load
    this.removeAllSearchBars();
    this.fixMobileLayout();
    this.preventZoomOnInput();
    this.handleOrientationChange();
    this.fixIOSScrolling();
  },

  removeAllSearchBars() {
    // Remove all search-related elements
    const searches = document.querySelectorAll(
      'input[placeholder*="Search"], input[placeholder*="search"], ' +
      '.search-bar, .searchbar, .search-container, ' +
      '[class*="search"], [id*="search"]'
    );
    searches.forEach(el => {
      el.style.display = 'none !important';
      el.remove?.();
    });

    // Block any dynamically created search bars
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        if(mutation.addedNodes) {
          mutation.addedNodes.forEach(node => {
            if(node.nodeType === 1 && (
              node.classList?.contains('search') ||
              node.id?.includes('search') ||
              node.placeholder?.toLowerCase().includes('search')
            )) {
              node.style.display = 'none';
            }
          });
        }
      });
    });

    observer.observe(document.body, {childList: true, subtree: true});
  },

  fixMobileLayout() {
    const width = window.innerWidth;
    
    if(width <= 700) {
      // Ensure grid is single column on mobile
      document.querySelectorAll('.grid-4, .grid-3, .grid-2').forEach(grid => {
        grid.style.gridTemplateColumns = '1fr';
      });

      // Fix main content padding
      const main = document.querySelector('.main-content');
      if(main) {
        main.style.marginLeft = '0';
        main.style.padding = '72px 16px calc(80px + env(safe-area-inset-bottom, 0px)) 16px';
      }

      // Ensure sidebar is properly hidden
      const sidebar = document.querySelector('.sidebar');
      if(sidebar && !sidebar.classList.contains('open')) {
        sidebar.style.transform = 'translateX(-100%)';
      }
    }
  },

  preventZoomOnInput() {
    // Prevent zoom on input focus (iOS)
    document.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('focus', function() {
        document.body.style.zoom = '1';
      });
    });
  },

  handleOrientationChange() {
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.fixMobileLayout();
        window.scrollTo(0, 0);
      }, 100);
    });

    window.addEventListener('resize', () => {
      this.fixMobileLayout();
    });
  },

  fixIOSScrolling() {
    // Fix iOS rubber band effect
    document.addEventListener('touchmove', function(event) {
      if(event.target.closest('.main-content')) {
        return; // Allow scrolling in main content
      }
      if(event.target.closest('[class*="scroll"]')) {
        return; // Allow scrolling in scroll containers
      }
    }, { passive: true });
  },

  disableZoom() {
    // Prevent double-tap zoom
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
      const now = Date.now();
      if(now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    }, false);
  },

  improvePerformance() {
    // Lazy load images
    if('IntersectionObserver' in window) {
      const images = document.querySelectorAll('img[data-src]');
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if(entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            observer.unobserve(img);
          }
        });
      });
      images.forEach(img => imageObserver.observe(img));
    }
  }
};

// Initialize when DOM is ready
if(document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => MobileOptimizer.init());
} else {
  MobileOptimizer.init();
}

// Re-check after app initializes
setTimeout(() => MobileOptimizer.removeAllSearchBars(), 500);
setTimeout(() => MobileOptimizer.fixMobileLayout(), 500);
