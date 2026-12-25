import '../../shared/clean-url.js'; // clean URLs: must stay the first import
if (window.parent !== window && location.search.includes('osPreview=1') && globalThis.campusStorage) {
  import('./practice/preview.js');
} else {
  import('./main.js');
}
