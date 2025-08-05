# HOA Property Management SaaS - Figma Design Specification

## Design System

### Color Palette
- **Primary Blue**: #2563EB (Main brand color)
- **Secondary Blue**: #1E40AF (Darker shade for emphasis)
- **Success Green**: #10B981 (Approvals, payments)
- **Warning Orange**: #F59E0B (Pending items)
- **Error Red**: #EF4444 (Rejections, overdue)
- **Neutral Gray**: #6B7280 (Text, borders)
- **Light Gray**: #F3F4F6 (Backgrounds)
- **White**: #FFFFFF (Cards, content)

### Typography
- **Primary Font**: Inter (Modern, clean, highly readable)
- **Headings**: 
  - H1: 32px, Bold
  - H2: 24px, Bold
  - H3: 20px, SemiBold
  - H4: 16px, SemiBold
- **Body Text**: 14px, Regular
- **Small Text**: 12px, Regular

### Spacing System
- 4px base unit
- 8px, 16px, 24px, 32px, 48px, 64px

### Component Library

#### Buttons
- **Primary Button**: Blue background, white text, 12px border radius
- **Secondary Button**: White background, blue border and text
- **Danger Button**: Red background, white text
- **Ghost Button**: Transparent background, colored text

#### Cards
- White background
- 8px border radius
- Subtle shadow (0 1px 3px rgba(0,0,0,0.1))
- 16px padding

#### Form Elements
- **Input Fields**: 8px border radius, 12px padding
- **Select Dropdowns**: Same styling as inputs
- **Checkboxes**: Custom styled with blue accent
- **Radio Buttons**: Custom styled with blue accent

## Page Designs

### 1. Authentication Pages

#### Login Page
```
Layout: Centered card on gradient background
Elements:
- Logo (top center)
- "Welcome Back" heading
- Email input field
- Password input field
- "Forgot Password?" link
- "Sign In" button
- "Don't have an account? Sign up" link
- Role selector (Homeowner/Board Member/Vendor)
```

#### Registration Page
```
Layout: Multi-step form
Step 1:
- Role selection (Homeowner/Board Member/Vendor)
- Basic info (name, email, password)

Step 2:
- Property details (if homeowner)
- Company details (if vendor)
- Board member verification (if board member)

Step 3:
- Terms and conditions
- Email verification
```

### 2. Dashboard Pages

#### Homeowner Dashboard
```
Header:
- Logo and navigation
- User profile dropdown
- Notifications bell

Sidebar:
- Dashboard (active)
- My Properties
- Payments
- Requests
- Documents
- Surveys
- Settings

Main Content:
- Welcome message with user name
- Quick stats cards:
  * Outstanding Balance
  * Pending Requests
  * Recent Announcements
  * Upcoming Payments

- Recent Activity feed
- Quick actions:
  * Pay Dues
  * Submit Request
  * View Documents
```

#### Board Member Dashboard
```
Header: Same as homeowner

Sidebar:
- Dashboard (active)
- Properties Management
- Requests Management
- Financial Reports
- Announcements
- Surveys
- Vendors
- Documents
- Settings

Main Content:
- Overview stats:
  * Total Properties
  * Pending Requests
  * Outstanding Payments
  * Active Vendors

- Recent activity:
  * New requests
  * Payment updates
  * Vendor bids

- Quick actions:
  * Review Requests
  * Post Announcement
  * Create Survey
  * View Reports
```

#### Vendor Dashboard
```
Header: Same as others

Sidebar:
- Dashboard (active)
- My Bids
- Contracts
- Documents
- Invoices
- Settings

Main Content:
- Overview stats:
  * Active Bids
  * Won Contracts
  * Pending Payments
  * Performance Rating

- Recent activity:
  * New bid opportunities
  * Contract updates
  * Payment notifications

- Quick actions:
  * Submit Bid
  * Upload Documents
  * View Contracts
```

### 3. Feature Pages

#### Properties Management
```
Layout: Table with filters and actions

Header:
- "Properties" title
- Add Property button
- Search bar
- Filter dropdowns (Status, Type)

Table Columns:
- Property Address
- Owner Name
- Property Type
- Status
- Outstanding Balance
- Actions (View, Edit, Delete)

Pagination at bottom
```

#### Requests Management
```
Layout: Kanban board or list view

Filters:
- Status (All, Pending, Approved, Rejected, In Progress)
- Category (Maintenance, Architectural, General)
- Priority (Low, Medium, High)
- Date range

Request Cards:
- Request ID
- Title and description
- Requester name
- Property address
- Category and priority
- Status badge
- Created date
- Actions (Approve, Reject, Assign)
```

#### Payment Portal
```
Layout: Clean, payment-focused design

Payment Form:
- Amount field
- Payment method selection
- Card details (if applicable)
- Billing address
- Terms checkbox
- Pay button

Payment History:
- Transaction ID
- Date
- Amount
- Status
- Receipt download
```

#### Announcements
```
Layout: Blog-style with admin controls

For Board Members:
- Create Announcement button
- Draft announcements
- Published announcements
- Analytics (views, engagement)

For Homeowners:
- Announcement cards with:
  * Title
  * Content preview
  * Author
  * Date
  * Read/Unread status
```

#### Surveys
```
Layout: Interactive survey builder and viewer

Survey Builder (Board Members):
- Drag-and-drop question builder
- Question types:
  * Multiple choice
  * Rating scales
  * Text responses
  * Yes/No
- Preview mode
- Publish settings

Survey Viewer (Homeowners):
- Progress indicator
- Question cards
- Navigation buttons
- Submit button
```

#### Vendor Bidding
```
Layout: Bid submission and management

Bid Submission:
- Request details
- Bid amount
- Description
- Timeline
- Supporting documents
- Submit bid button

Bid Management:
- My bids table
- Status tracking
- Bid history
- Performance metrics
```

### 4. Mobile Responsive Design

#### Mobile Navigation
```
Bottom tab bar:
- Dashboard (home icon)
- Requests (clipboard icon)
- Payments (credit card icon)
- Documents (folder icon)
- Profile (user icon)
```

#### Mobile Cards
```
- Stacked layout
- Swipe actions
- Pull-to-refresh
- Infinite scroll for lists
```

### 5. Interactive Elements

#### Notifications
```
Toast notifications:
- Success (green)
- Error (red)
- Warning (orange)
- Info (blue)

In-app notifications:
- Notification center dropdown
- Unread count badge
- Real-time updates
```

#### Loading States
```
- Skeleton screens
- Progress bars
- Spinning loaders
- Shimmer effects
```

#### Empty States
```
- Illustrations
- Helpful messages
- Call-to-action buttons
- Quick start guides
```

## Component Specifications

### Data Tables
```
- Sortable columns
- Bulk actions
- Row selection
- Export functionality
- Responsive design
```

### Forms
```
- Validation messages
- Auto-save
- Progress indicators
- Field grouping
- Conditional fields
```

### Modals
```
- Backdrop blur
- Close on escape
- Focus trap
- Responsive sizing
```

### Charts and Graphs
```
- Payment trends
- Request statistics
- Vendor performance
- Community engagement
```

## Accessibility Guidelines

### Color Contrast
- Minimum 4.5:1 ratio for normal text
- Minimum 3:1 ratio for large text

### Keyboard Navigation
- Tab order
- Focus indicators
- Skip links

### Screen Reader Support
- Alt text for images
- ARIA labels
- Semantic HTML

## Animation Guidelines

### Micro-interactions
- Button hover states
- Form field focus
- Loading transitions
- Success/error feedback

### Page Transitions
- Smooth navigation
- Loading states
- Error boundaries

## File Organization

### Figma File Structure
```
📁 HOA Property Management
├── 🎨 Design System
│   ├── Colors
│   ├── Typography
│   ├── Components
│   └── Icons
├── 📱 Pages
│   ├── Authentication
│   ├── Homeowner Dashboard
│   ├── Board Member Dashboard
│   ├── Vendor Dashboard
│   └── Feature Pages
├── 🔧 Components
│   ├── Navigation
│   ├── Forms
│   ├── Tables
│   └── Modals
└── 📐 Wireframes
    ├── Desktop
    ├── Tablet
    └── Mobile
```

## Implementation Notes

### Responsive Breakpoints
- Desktop: 1200px+
- Tablet: 768px - 1199px
- Mobile: 320px - 767px

### Performance Considerations
- Optimize images
- Lazy loading
- Progressive enhancement
- Caching strategies

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

This specification provides a comprehensive foundation for creating a professional, user-friendly HOA Property Management SaaS platform that meets all the requirements while maintaining excellent usability across all user roles and devices.