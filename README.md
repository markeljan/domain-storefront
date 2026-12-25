# Domain storefront

Show your domains on one page. Visitors can search the collection, save a shortlist and ask about a particular name. This Next.js App Router template works with ordinary HTTPS listing links or a [domains.fun portfolio](https://domains.fun/app?tab=page).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmarkeljan%2Fdomain-storefront)

![Names in bloom, a sample collection with search and shortlist buttons](preview.png)

## Try it

Deploy the example above or run it locally with Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Tap a heart, open **Shortlist** or choose **Try inquiry** for a sample message. The six reserved `.example` names are fictional. No offer or email is sent.

## Use your portfolio link

[Deploy with a portfolio link](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmarkeljan%2Fdomain-storefront&env=PORTFOLIO_URL&envDescription=Paste%20the%20public%20domains.fun%20portfolio%20link%20you%20want%20to%20display.%20Use%20only%20a%20link%20you%20own.&envLink=https%3A%2F%2Fgithub.com%2Fmarkeljan%2Fdomain-storefront%23use-your-portfolio-link)

1. In [domains.fun](https://domains.fun/domain-for-sale-page?ref=storefront), verify the names you control and make the ones you want to share public.
2. Open [Portfolio page](https://domains.fun/app?tab=page). Choose up to 50 public listings, review and publish. Choose **Copy link**.
3. Paste the complete address into `PORTFOLIO_URL` when deploying. For local development, copy `.env.example` to `.env.local` and set it there. No API key or registrar credentials are needed.
4. Check the prices, descriptions and destinations before sharing your storefront. Only use a collection you have permission to share.

On each new page load the server reads the selected names, descriptions and USD asking prices from domains.fun. It passes no visitor cookies or search terms. A configured feed takes precedence over the example file. Removing a selection, losing verification or disabling the page removes those names on the next load. An open tab or a saved copy can still contain the old information. Failed requests never fall back to sample names.

**Ask price** opens a nonbinding price question. **Make offer** opens a listing for review. Buyers verify their email on domains.fun before sending anything. The template itself never accepts bids, takes payments or transfers names. Visits, questions and offers from this site appear under **Custom storefront** in domains.fun.

## Use your own listing links

Leave `PORTFOLIO_URL` blank and replace all the examples in [collection.ts](collection.ts) with 1 to 50 of your own names. Each one needs a public HTTPS inquiry page.

```ts
{
  name: 'example.org',
  description: 'A home for an independent journal.',
  askingUSD: null,
  url: 'https://seller.example/listings/example.org',
}
```

Use lowercase ASCII names and a plain-text description up to 240 characters. Replace the placeholder URL with a real listing page. Set a whole-dollar asking price or use `null` for offers. **View listing** takes visitors to the page you chose.

Check your links and redeploy when a name sells. Local lists do not check ownership or availability. Keep private links, personal contact details, tokens and confidential minimums out of this file.

## Make it yours

- Edit `title` and `label` in [collection.ts](collection.ts) in either mode.
- Change the palette in [app/style.css](app/style.css) or flowers in [app/art.tsx](app/art.tsx).
- Use a Next.js server host. Hosting and custom domains may cost money. You can try this template without changing DNS or email.
- The layout asks search engines to skip your collection by default. Anyone with your URL can still see the names.
- Search and shortlists stay on the page. Copy your shortlist before you leave or reload. The template has no analytics script or external font requests. Hosts and linked sites have their own policies.

## Check the build

```sh
npm test
npm run typecheck
npm run build
npm start
```

[Template use](LICENSE) · [Contact domains.fun](https://domains.fun/contact)
