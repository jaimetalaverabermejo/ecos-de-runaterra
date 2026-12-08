export default {
  // Relative asset paths make the same build work on GitHub Pages,
  // Hostinger root/subfolders and other static hosting targets.
  base: './',
  build: {
    rolldownOptions: {
      input: { game: 'index.html', shurima: 'shurima-sandstorm.html' }
    }
  }
};
