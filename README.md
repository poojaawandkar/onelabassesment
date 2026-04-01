# ReconciliationPro - Dashboard UI

A responsive reconciliation dashboard built with React + Vite featuring a clean, modern fintech design. This project provides a professional interface for managing transaction reconciliation, bank settlements, and financial discrepancies.

## Features

✨ **Responsive Design:** Works seamlessly on desktop, tablet, and mobile devices
🎨 **Modern UI:** Clean fintech styling with soft grays, white cards, and subtle shadows
📊 **Dashboard:** Summary cards showing key metrics (Total Transactions, Matched, Missing, Duplicates, etc.)
💳 **Platform Transactions:** Browse and search all payment platform transactions
🏦 **Bank Settlements:** View bank settlement data with filtering and sorting
📈 **Reconciliation Results:** Tabbed interface showing matched, missing, duplicate, and other reconciliation findings
🔄 **Sidebar Navigation:** Collapsible sidebar with navigation between pages
📱 **Mobile Navigation:** Toggle button for responsive mobile experience

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx        # Top navigation bar
│   ├── Sidebar.jsx       # Left navigation sidebar
│   └── SummaryCard.jsx   # Reusable summary card component
├── pages/
│   ├── Dashboard.jsx     # Main dashboard with summary cards
│   ├── PlatformTable.jsx # Platform transactions table
│   ├── BankTable.jsx     # Bank settlements table
│   └── Results.jsx       # Reconciliation results with tabs
├── styles/
│   ├── index.css         # Global styles and utilities
│   ├── Navbar.css        # Navbar styling
│   ├── Sidebar.css       # Sidebar styling
│   └── Dashboard.css     # Dashboard and card styling
├── App.jsx               # Main application component
└── main.jsx              # Application entry point
```

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   Navigate to `http://localhost:5174/`

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build the project for production
- `npm run preview` - Preview the production build

## Components

### Dashboard (Dashboard.jsx)
- Summary cards showing key metrics
- Reconciliation status indicator
- Quick action buttons
- Run Reconciliation button with animated status

### Platform Transactions (PlatformTable.jsx)
- Searchable table of platform transactions
- Sortable columns (Transaction ID, Amount, Date, Type)
- Mock data with 15 sample transactions

### Bank Settlements (BankTable.jsx)
- Searchable table of bank settlements
- Sortable columns (Settlement ID, Transaction ID, Amount, Date)
- Summary statistics (Total Settlements, Total Amount, Average)

### Reconciliation Results (Results.jsx)
- 6 tabs: Matched, Missing, Next Month, Duplicates, Rounding, Refund Issues
- Dynamic table rendering based on tab selection
- Action buttons for reviews and investigations

## Styling

### Color Palette
- **Primary Blue:** `#0066cc`
- **Background:** `#f5f7fa`
- **Card Background:** `#ffffff`
- **Success Green:** `#10b981`
- **Error Red:** `#ef4444`
- **Warning Orange:** `#f59e0b`

### Key Features
- Soft gray background
- White card backgrounds
- Rounded corners (8px - 12px)
- Subtle shadows with hover effects
- Responsive grid layout
- Professional fintech aesthetic

## Mock Data

The application includes comprehensive mock data for:
- 15 Platform Transactions
- 12 Bank Settlements
- Matched reconciliations
- Missing transactions
- Future month transactions
- Duplicate transactions
- Rounding discrepancies
- Orphan refunds

## Responsive Breakpoints

- **Desktop:** Full sidebar, all content visible
- **Tablet (1024px):** Adjusted card sizes, readable on smaller screens
- **Mobile (768px):** Collapsible sidebar, single column layout
- **Small Devices (480px):** Optimized text sizes and spacing

## Features in Detail

### Dashboard
- **Summary Cards:** 6 cards showing key metrics with icons and trends
- **Reconciliation Status:** Live status indicator with animated pulse
- **Quick Actions:** Buttons for Import, Export, Settings, and Support

### Search & Sort
- **Platform Transactions:** Search by Transaction ID or Type
- **Bank Settlements:** Search by Settlement ID or Transaction ID
- **Sortable Columns:** Click on column headers to sort ascending/descending

### Tabs (Results Page)
- **Matched:** Successfully reconciled transactions
- **Missing:** Platform transactions with no bank settlement
- **Next Month:** Future scheduled settlements
- **Duplicates:** Potentially duplicate transactions
- **Rounding:** Minor amount discrepancies
- **Refund Issues:** Orphan refunds requiring investigation

## Browser Support

- Chrome/Chromium (Latest)
- Firefox (Latest)
- Safari (Latest)
- Edge (Latest)

## Technology Stack

- **React 18+** - UI Framework
- **Vite** - Fast build tool
- **CSS3** - Modern styling with CSS variables
- **JavaScript (ES6+)** - Plain JavaScript (no TypeScript)

## Getting Started

1. Clone or open this project
2. Run `npm install`
3. Run `npm run dev`
4. Open http://localhost:5174 in your browser
5. Navigate between pages using the sidebar
6. Click on the hamburger menu on mobile to toggle sidebar

## Future Enhancements

- Backend integration for real data
- Authentication & authorization
- Export to CSV/PDF
- Advanced filtering options
- Real-time reconciliation status
- Email notifications
- API integration with payment platforms and banks

---

Built with ❤️ for fintech professionals
