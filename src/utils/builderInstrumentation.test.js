import '@testing-library/jest-dom';
import { instrumentBuilderSections } from './builderInstrumentation';

describe('builderInstrumentation', () => {
  it('adds builder section metadata to uninstrumented template sections', () => {
    document.body.innerHTML = `
      <div id="root">
        <section class="retro-grain hero-shell"></section>
        <section class="product-grid"></section>
        <footer></footer>
      </div>
    `;

    const root = document.getElementById('root');
    const sections = instrumentBuilderSections(root, {
      templateId: 'retro',
      isBuilder: true,
      selectedSectionId: 'products'
    });

    expect(sections.map(section => section.id)).toEqual(['hero', 'products', 'footer']);
    expect(root.querySelector('[data-builder-section="hero"]')).toBeTruthy();
    expect(root.querySelector('[data-builder-section="products"]')).toHaveStyle('outline: 4px solid #a855f7');
    expect(root.querySelector('footer')).toHaveAttribute('data-builder-type', 'footer');
  });

  it('applies visibility and style overrides for published storefront rendering', () => {
    document.body.innerHTML = `
      <div id="root">
        <section class="hero"></section>
        <section class="products"></section>
      </div>
    `;

    const root = document.getElementById('root');
    instrumentBuilderSections(root, {
      templateId: 'minimal',
      isBuilder: false,
      overrides: {
        hero: {
          isVisible: false,
          settings: {
            backgroundColor: '#111111',
            textColor: '#eeeeee',
            paddingY: 48
          }
        }
      }
    });

    const hero = root.querySelector('[data-builder-section="hero"]');
    expect(hero).toHaveStyle('display: none');
    expect(hero).toHaveStyle('background-color: rgb(17, 17, 17)');
    expect(hero).toHaveStyle('color: rgb(238, 238, 238)');
    expect(hero).toHaveStyle('padding-top: 48px');
  });

  it('reflects content settings on existing template sections', () => {
    document.body.innerHTML = `
      <div id="root">
        <section class="hero">
          <h1>Original Hero</h1>
          <p>Original subtitle</p>
          <a href="#products">Original button</a>
          <img src="/original-banner.jpg" alt="Hero" />
        </section>
        <section id="products">
          <h2>Original Products</h2>
          <div class="grid"><article>Product</article></div>
        </section>
      </div>
    `;

    const root = document.getElementById('root');
    instrumentBuilderSections(root, {
      templateId: 'minimal',
      overrides: {
        hero: {
          type: 'hero',
          settings: {
            title: 'Launch Title',
            subtitle: 'Launch subtitle',
            buttonText: 'Start shopping',
            backgroundImage: '/uploads/new-banner.jpg'
          }
        },
        products: {
          type: 'product-grid',
          settings: {
            title: 'Featured Picks',
            columns: 3,
            textColor: '#123456',
            fontWeight: 'extra-bold'
          }
        }
      }
    });

    expect(root.querySelector('h1')).toHaveTextContent('Launch Title');
    expect(root.querySelector('.hero p')).toHaveTextContent('Launch subtitle');
    expect(root.querySelector('.hero a')).toHaveTextContent('Start shopping');
    expect(root.querySelector('.hero img')).toHaveAttribute('src', 'https://revonex-backend.onrender.com/uploads/new-banner.jpg');
    expect(root.querySelector('#products h2')).toHaveTextContent('Featured Picks');
    expect(root.querySelector('#products h2')).toHaveStyle('color: rgb(18, 52, 86)');
    expect(root.querySelector('#products h2')).toHaveStyle('font-weight: 800');
    expect(root.querySelector('#products .grid')).toHaveStyle('grid-template-columns: repeat(3, minmax(0, 1fr))');
  });
});
