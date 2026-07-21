import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('../../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

import { compileTemplate } from './DynamicTemplateRenderer';

describe('DynamicTemplateRenderer compileTemplate', () => {
  it('compiles templates that import builder template helpers', () => {
    const code = `
      import React from 'react';
      import { getBuilderTemplateSettings } from '../../utils/templateHelpers';

      export default function TestTemplate(props) {
        const settings = getBuilderTemplateSettings(props, {
          heroTitle: 'Default Hero',
          heroSubtitle: 'Default subtitle'
        });

        return (
          <section>
            <h1>{settings.heroTitle}</h1>
            <p>{settings.heroSubtitle}</p>
          </section>
        );
      }
    `;

    const Component = compileTemplate(code);

    expect(Component).toEqual(expect.any(Function));

    render(
      <Component
        store={{ storeName: 'Store fallback' }}
        overrides={{
          hero: {
            settings: {
              title: 'Builder Hero',
              subtitle: 'Builder subtitle',
            },
          },
        }}
      />
    );

    expect(screen.getByText('Builder Hero')).toBeInTheDocument();
    expect(screen.getByText('Builder subtitle')).toBeInTheDocument();
  });

  it('compiles templates that import image helpers with backend upload URLs', () => {
    const code = `
      import React from 'react';
      import { getImageUrl } from '../../utils/imageHelpers';

      export default function TestTemplate(props) {
        return <img alt="Hero" src={getImageUrl(props.store.banner)} />;
      }
    `;

    const Component = compileTemplate(code);

    render(<Component store={{ banner: '/uploads/banner.png' }} />);

    expect(screen.getByRole('img', { name: 'Hero' })).toHaveAttribute(
      'src',
      'https://revonex-backend.onrender.com/uploads/banner.png'
    );
  });

  it('keeps placeholder assets on the frontend instead of rewriting them as backend uploads', () => {
    const code = `
      import React from 'react';
      import { getImageUrl, getProductImages } from '../../utils/imageHelpers';

      export default function TestTemplate(props) {
        return <img alt="Product" src={getImageUrl(getProductImages(props.images)[0])} />;
      }
    `;

    const Component = compileTemplate(code);

    render(<Component images={[]} />);

    expect(screen.getByRole('img', { name: 'Product' })).toHaveAttribute(
      'src',
      '/placeholder.svg'
    );
  });
});
