# CSS CUSTOMIZATION REFERENCE

## 📐 Spacing & Sizing

```css
/* Profile Components */
.profile-avatar-premium { width: 80px; height: 80px; font-size: 28px; }
.profile-chip-premium { font-size: 12px; padding: 6px 14px; }

/* Stat Components */
.stat-card-premium { padding: 20px; }
.stat-icon-premium { width: 46px; height: 46px; font-size: 20px; }

/* Vital Components */
.vital-card-premium { padding: 18px; }
.vital-val-premium { font-size: 24px; }
.vital-name-premium { font-size: 12px; }

/* Appointment Components */
.appt-card-premium { padding: 18px; }
.appt-cal-premium { width: 54px; }
.appt-doc-avatar-premium { width: 44px; height: 44px; font-size: 15px; }
.appt-cal-day { font-size: 24px; }

/* Record Components */
.record-card-premium { padding: 20px; }
.record-title-premium { font-size: 15px; }
```

## 🎨 Color Customization

### Gradients
```css
/* Primary Blue Gradient */
background: linear-gradient(135deg, #0b2a68 0%, #1153ad 100%);

/* Light Blue Backgrounds */
background: linear-gradient(135deg, #e5f1ff 0%, #d4e6fd 100%);
background: linear-gradient(135deg, #e6f6ff 0%, #d4f0ff 100%);

/* Status Color Gradients */
/* Green - Success */
background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);

/* Amber - Warning */
background: linear-gradient(135deg, #fff8e1 0%, #ffe082 100%);

/* Red - Error */
background: linear-gradient(135deg, #ffebee 0%, #ef9a9a 100%);
```

### Shadow Definitions
```css
/* Card Shadows */
box-shadow: 0 4px 12px rgba(13, 71, 161, 0.06);      /* Base */
box-shadow: 0 12px 28px rgba(13, 71, 161, 0.12);     /* Hover */

/* Avatar Shadows */
box-shadow: 0 8px 24px rgba(7, 29, 73, 0.28);        /* Profile */
box-shadow: 0 4px 12px rgba(13, 71, 161, 0.15);      /* Doctor */

/* Inset Shadows */
box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.05);     /* Progress bars */
```

## 🎬 Animation Properties

```css
/* Smooth Transitions */
transition: all 0.3s ease;                           /* Standard */
transition: all 0.25s ease;                          /* Chip hover */
transition: all 0.2s ease;                           /* Badge */
transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);  /* Premium */

/* Transform Effects */
transform: translateY(-2px);                         /* Lift up */
transform: translateY(-4px);                         /* Deeper lift */
transform: scale(1.1) rotate(5deg);                  /* Icon on hover */
transform: scale(1.05);                              /* Subtle scale */
transform: scale(0.98);                              /* Button press */

/* Letter Spacing */
letter-spacing: -0.5px;                              /* Vital values */
letter-spacing: 0.3px;                               /* Calendar top */
letter-spacing: 0.4px;                               /* Record labels */
```

## 🔘 Border Customization

```css
/* Rounded Corners */
border-radius: 50%;           /* Circles (avatars, badges) */
border-radius: 18px;          /* Cards */
border-radius: 16px;          /* Premium cards */
border-radius: 14px;          /* Icons */
border-radius: 26px;          /* Buttons */
border-radius: 20px;          /* Badges */
border-radius: 24px;          /* Tag pills */
border-radius: 30px;          /* Large pills */

/* Border Styles */
border: 1px solid rgba(13, 71, 161, 0.08);          /* Light */
border: 1px solid rgba(13, 71, 161, 0.1);           /* Medium */
border: 1.5px solid #165fbe;                        /* Secondary btn */
border: 2px solid rgba(255, 255, 255, 0.6);         /* Avatar outline */
border: 3px solid rgba(255, 255, 255, 0.5);         /* Profile avatar */
```

## 📱 Responsive Breakpoints

```css
/* Tablet (1024px and below) */
@media (max-width: 1024px) {
  .record-detail-grid-premium { grid-template-columns: 1fr; }
  .record-card-premium { flex-direction: column; }
  .record-actions-premium { flex-direction: row; width: 100%; }
  .btn-primary-premium,
  .btn-secondary-premium { flex: 1; }
}

/* Mobile (768px and below) */
@media (max-width: 768px) {
  .profile-avatar-premium { width: 64px; height: 64px; font-size: 22px; }
  .stat-card-premium { padding: 16px; }
  .stat-icon-premium { width: 40px; height: 40px; font-size: 18px; }
  
  .vital-card-premium { padding: 14px; }
  .vital-val-premium { font-size: 20px; }
  
  .appt-doc-avatar-premium { width: 40px; height: 40px; font-size: 14px; }
  .appt-card-premium { flex-direction: column; gap: 12px; padding: 14px; }
  
  .record-card-premium { flex-direction: column; padding: 16px; gap: 12px; }
  .record-actions-premium { flex-direction: row; width: 100%; }
  .btn-primary-premium,
  .btn-secondary-premium { flex: 1; padding: 8px 12px; font-size: 12px; }
}
```

## 🎯 Font Weight & Typography

```css
/* Font Weights */
font-weight: 400;   /* Regular body text */
font-weight: 500;   /* Labels, secondary text */
font-weight: 600;   /* Emphasis, button text */
font-weight: 700;   /* Headings, strong emphasis */
font-weight: 800;   /* Large numbers (stats) */
font-weight: 900;   /* Extra bold (calendar days) */

/* Line Height */
line-height: 1.2;   /* Headings */
line-height: 1.3;   /* Titles */
line-height: 1.4;   /* Body text */
line-height: 1.5;   /* Long form text */
```

## 🌊 Opacity & Layering

```css
/* Background Watermarks */
opacity: 0.06;          /* Subtle icon background */
opacity: 0.05;          /* Very subtle gradients */

/* Badge Opacity */
opacity: 0.96;          /* Chip icons */
opacity: 0.95;          /* Chip text */

/* Top Border Lines */
background: linear-gradient(90deg, transparent, rgba(22, 95, 190, 0.5), transparent);
background: linear-gradient(90deg, transparent, rgba(22, 95, 190, 0.4), transparent);
```

## 🔗 Z-Index Layering

```css
/* Positioning Hierarchy */
position: absolute;
z-index: 0;    /* Watermark icons (behind) */
z-index: 1;    /* Content (standard) */
z-index: 2;    /* Badges (top-right) */
```

## ✏️ Quick Customization Examples

### Change Primary Blue Color
```css
/* Original */
--blue: #165fbe;

/* New custom blue */
--blue: #1e40af;  /* Darker */
--blue: #3b82f6;  /* Lighter */
```

### Increase Shadow Intensity
```css
/* Original */
box-shadow: 0 4px 12px rgba(13, 71, 161, 0.06);

/* More prominent */
box-shadow: 0 4px 16px rgba(13, 71, 161, 0.12);

/* Subtle */
box-shadow: 0 2px 8px rgba(13, 71, 161, 0.04);
```

### Adjust Animation Speed
```css
/* Original (0.3s) */
transition: all 0.3s ease;

/* Faster (0.2s) */
transition: all 0.2s ease;

/* Slower (0.5s) */
transition: all 0.5s ease;
```

### Modify Card Padding
```css
/* Add more breathing room */
.stat-card-premium { padding: 24px; }      /* From 20px */
.vital-card-premium { padding: 20px; }     /* From 18px */
.appt-card-premium { padding: 20px; }      /* From 18px */
.record-card-premium { padding: 24px; }    /* From 20px */
```

## 🎨 Creating Variants

### Dark Mode Example
```css
.dark-mode .vital-card-premium {
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  border-color: rgba(148, 163, 184, 0.2);
}

.dark-mode .vital-val-premium {
  color: #f1f5f9;
}
```

### Compact Mode
```css
.compact-mode .profile-avatar-premium { width: 60px; height: 60px; }
.compact-mode .stat-card-premium { padding: 12px; }
.compact-mode .vital-card-premium { padding: 10px; }
```

---

## 📌 Important Notes

1. All classes use `premium` suffix to avoid conflicts with old styling
2. Maintain consistent gap sizes: 8px, 10px, 12px, 14px, 16px
3. Use cubic-bezier for premium animations
4. Keep shadow layers consistent throughout
5. Test responsiveness on all breakpoints

---

**Pro Tips:**
- 💡 Use CSS variables for easy theme switching
- 🎨 Gradients give premium feel without overdoing it
- 🎬 Smooth transitions matter for polish
- 📱 Test mobile views early and often
- 🔄 Maintain consistent hover states across components
