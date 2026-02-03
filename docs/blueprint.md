# **App Name**: MarginPilot

## Core Features:

- Seller Account Sync: Connect and synchronize data from multiple e-commerce seller accounts (Shopee, Mercado Libre).
- Automated Price Updates: Schedule hourly updates to fetch and update product prices from integrated e-commerce APIs using a rate-limited tool, stored in Firestore.
- Real-time Margin Calculation: Automatically calculate profit margins based on sale price, cost price, and platform fees via Firestore triggers.
- Cost Price Input: Enable manual input of cost prices with instant Firestore updates upon data entry.
- Profit Table: Display real-time profit margins in a data grid format (TanStack Table) with visual updates when prices or margins change.
- Dashboard Overview: Provide a dashboard with an overview of connected seller accounts, aggregating key metrics such as total sales, margin averages, etc.
- Configurable Fee Structure: Allow configuration of tax rates, agency commissions, and other fees via a settings panel per seller.

## Style Guidelines:

- Primary color: Deep sky blue (#33A8FF), for a clean and trustworthy aesthetic.
- Background color: Off-white (#F5F7FA), providing a light and spacious feel.
- Accent color: Emerald green (#50C878) to highlight key metrics and positive profit margins.
- Body and headline font: 'Inter' sans-serif, providing a modern and neutral appearance.
- Use simple, line-based icons for clear visual representation of data points and actions.
- Implement a clean and structured layout with clear separation of concerns between data table, input fields, and dashboard elements.
- Use subtle transition animations for real-time data updates to enhance user awareness without being disruptive.