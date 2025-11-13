# Cafe POS System - Kurdistan Edition

A comprehensive Point of Sale (POS) system specifically designed for small cafés in Kurdistan, featuring offline-first architecture, Kurdish and Arabic language support, and essential business features.

## Features

### Core Features ✅
- **Product Management**: Add, edit, and manage products with Kurdish and Arabic names
- **Simple Checkout Interface**: Easy-to-use cart system with quick product selection
- **Cash Transaction Recording**: Track all cash payments with change calculation
- **Daily Sales Reports**: View comprehensive reports with transaction details
- **Offline-First**: Works completely without internet connection using IndexedDB
- **Bilingual Support**: Full Kurdish (Sorani) and Arabic language interface
- **Responsive Design**: Works on tablets, old laptops, and desktop computers

### Must-Have Features ✅
- **Receipt Printing**: Print receipts to thermal printers (via Bluetooth or browser print)
- **Inventory Tracking**: Real-time stock level monitoring with low stock alerts
- **Employee Shift Tracking**: Track which employee made which sales
- **End-of-Day Reconciliation**: Cash counting and reconciliation with expected amounts

### Additional Features ✅
- **PDF Export**: Export daily/weekly sales reports as PDF
- **Excel Export**: Export reports and data to Excel format
- **PIN Authentication**: Secure login system for employees
- **Multiple Categories**: Organize products by category
- **Stock Alerts**: Automatic alerts when products run low

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS v3
- **Database**: IndexedDB (via Dexie.js) for offline storage
- **i18n**: react-i18next for Kurdish and Arabic translations
- **Reports**: jsPDF and xlsx for export functionality
- **Build Tool**: Vite

## Installation & Setup

### Prerequisites
- Node.js 18+ and npm installed on your machine

### Quick Start

1. **Clone or download this repository**
   ```bash
   cd democafe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

To create an optimized production build:

```bash
npm run build
```

The built files will be in the `dist` directory. You can serve them with any static file server.

### Preview Production Build

```bash
npm run preview
```

## Default Credentials

**Admin Account:**
- Name: بەڕێوەبەر (Manager)
- PIN: `1234`
- Role: Admin

You can add more employees from the Employees page once logged in.

## Usage Guide

### 1. Login
- Enter your 4-6 digit PIN using the keypad
- Default PIN is `1234` for the admin account

### 2. Start Your Shift
- Before making sales, start a shift by clicking "Start Shift"
- Enter the starting cash amount in the register
- This is required for end-of-day reconciliation

### 3. Making Sales (POS)
- Select products from the grid or use search/category filters
- Adjust quantities in the cart
- Click "Complete Sale"
- Enter amount paid
- System calculates change automatically
- Print receipt if needed

### 4. Product Management
- Add new products with Kurdish and Arabic names
- Set prices in IQD (Iraqi Dinar)
- Configure stock levels and low stock thresholds
- Organize by categories
- Add barcodes for future scanner integration

### 5. Inventory Management
- View all products and their stock levels
- Get alerts for low stock items
- Adjust stock quantities (increase/decrease)
- Track stock movements

### 6. Reports
- View daily sales summaries
- Export reports to PDF or Excel
- See employee performance
- Track transaction details
- Filter by date range

### 7. End of Shift
- Go to Employees page
- Click "End Shift"
- Count and enter ending cash amount
- System shows expected vs actual cash
- Add notes if there are discrepancies

### 8. Settings
- Configure café name (Kurdish and Arabic)
- Set language preference (Kurdish/Arabic)
- Customize receipt footer message
- Enable/disable low stock alerts
- Add address and phone number

## Offline Functionality

This POS system is designed to work completely offline:

- All data is stored locally in the browser's IndexedDB
- No internet connection required for daily operations
- Works even with power outages (data persists)
- Perfect for areas with unreliable internet

## Receipt Printing

### Thermal Printer (Bluetooth)
1. Click "Print Receipt" after completing a sale
2. Browser will request Bluetooth permission
3. Select your thermal printer
4. Receipt will print automatically

### Browser Print (Fallback)
If Bluetooth is not available, the system will use the browser's print dialog:
1. Click "Print Receipt"
2. Select your printer from the browser dialog
3. Adjust print settings if needed
4. Print

### Receipt Format
- 80mm thermal paper compatible
- Café name and details
- Transaction number and date
- Items with quantities and prices
- Total, paid, and change amounts
- Custom footer message

## Data Backup

**Important**: Since all data is stored in the browser, make sure to:

1. **Export Reports Regularly**: Use the Excel export feature weekly
2. **Don't Clear Browser Data**: This will delete all your sales records
3. **Use the Same Browser**: Always use the same browser profile
4. **Backup Tips**:
   - Export all products to Excel weekly
   - Export sales reports daily
   - Keep the exported files safe

## Browser Compatibility

Tested and working on:
- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

**Recommended**: Use Chrome or Edge for best performance and Bluetooth printer support.

## Sample Data

The system comes with pre-populated sample products:
- چای (Tea) - 500 IQD
- قاوە (Coffee) - 1,000 IQD
- کاپوچینۆ (Cappuccino) - 1,500 IQD
- ئەسپرێسۆ (Espresso) - 1,200 IQD
- شیرمێشی (Orange Juice) - 1,000 IQD
- کێک (Cake) - 2,000 IQD
- ساندویچ (Sandwich) - 2,500 IQD

Feel free to edit or delete these and add your own products.

## Troubleshooting

### Issue: "Database not loading"
**Solution**: Clear browser cache and reload the page

### Issue: "Receipt not printing"
**Solution**:
- Check if printer is powered on
- Try using browser print dialog instead
- Make sure printer is Bluetooth-connected

### Issue: "Lost all data"
**Solution**:
- Don't use browser's "Clear Data" option
- Export backups regularly
- Data cannot be recovered if browser data is cleared

### Issue: "Page is slow on old laptop"
**Solution**:
- Close other browser tabs
- Use Chrome/Edge instead of other browsers
- Reduce number of products displayed (use categories)

## Future Enhancements (Nice to Have)

These features can be added in future versions:
- ❌ Barcode scanner support
- ❌ Customer loyalty tracking
- ❌ Multi-location sync when online
- ❌ WhatsApp integration for daily reports
- ❌ Credit/debit card payment support
- ❌ Table management for dine-in orders
- ❌ Kitchen display system integration

## Security Notes

- PIN codes are stored locally in IndexedDB
- No data is sent to external servers
- All processing happens in the browser
- Make sure to keep your device secure
- Change default PIN after first login

## Support & Customization

To customize this POS system for your specific needs:

1. **Change Colors**: Edit `src/index.css` to update color schemes
2. **Add More Languages**: Add translations in `src/i18n/`
3. **Modify Receipt**: Edit `src/utils/print.ts`
4. **Add Fields**: Update types in `src/types/index.ts`

## License

This is an MVP (Minimum Viable Product) built for demonstration purposes. Feel free to modify and use it for your café.

## Credits

Built with React, TypeScript, and Tailwind CSS for cafés in Kurdistan.

---

**Version**: 1.0.0
**Last Updated**: November 2025
**Currency**: IQD (Iraqi Dinar)
**Languages**: Kurdish (Sorani) & Arabic
