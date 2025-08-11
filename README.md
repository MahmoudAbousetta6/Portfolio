# 🌟 Web Portfolio - Mahmoud Abousetta

A modern, responsive web portfolio showcasing game development and XR projects. Built with Next.js 15, TypeScript, and Tailwind CSS.

## ✨ Features

- **🎮 Game & XR Focus**: Specialized portfolio for immersive digital experiences
- **📱 Fully Responsive**: Optimized for all devices and screen sizes
- **🌙 Dark/Light Theme**: Toggle between themes with persistent preference
- **📁 Project Showcase**: Interactive project gallery with media uploads
- **📧 Contact Form**: Integrated contact system with file uploads
- **🎯 Dynamic Content**: Content management through dashboard JSON configuration
- **⚡ Performance**: Built with Next.js 15 and optimized for speed
- **🔒 Type Safe**: Full TypeScript implementation
- **🎨 Modern UI**: Beautiful components built with Radix UI and Tailwind CSS

## 🚀 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Accessible component primitives
- **Framer Motion** - Smooth animations and transitions

### Backend & Services
- **Firebase** - Authentication, storage, and hosting
- **Genkit AI** - AI-powered features and integrations
- **Nodemailer** - Email functionality
- **Resend** - Email delivery service

### Development Tools
- **ESLint** - Code quality and consistency
- **PostCSS** - CSS processing
- **Turbopack** - Fast development builds

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Admin dashboard
│   └── projects/          # Dynamic project pages
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (Radix UI)
│   └── sections/         # Page sections
├── contexts/              # React contexts
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and configurations
└── types/                 # TypeScript type definitions
```

## 🎯 Key Components

### Hero Section
- Dynamic title and description
- Professional portrait
- Call-to-action elements

### Project Showcase
- Interactive project cards
- Media galleries (images, videos)
- Category filtering
- Technology stack display

### Contact System
- Form validation with Zod
- File upload support
- Email integration
- Country selector

### Theme System
- Dark/light mode toggle
- Persistent theme preference
- Smooth transitions

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase account (for backend features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/MahmoudAbousetta6/web-portfolio.git
   cd web-portfolio
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Setup**
   Create a `.env.local` file:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   
   # Email Configuration
   RESEND_API_KEY=your_resend_key
   SMTP_HOST=your_smtp_host
   SMTP_PORT=your_smtp_port
   SMTP_USER=your_smtp_user
   SMTP_PASS=your_smtp_password
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:9002](http://localhost:9002)

## 📝 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run genkit:dev` - Start Genkit AI development server

## 🎨 Customization

### Content Management
Edit `src/lib/content.json` to customize:
- Hero section content
- Project information
- Contact form settings
- Site navigation order
- Section visibility

### Styling
- Modify `tailwind.config.ts` for theme customization
- Update `src/app/globals.css` for global styles
- Customize component styles in individual component files

### Adding New Sections
1. Create the section component in `src/components/`
2. Add it to the main page layout
3. Update the navigation order in content.json
4. Configure visibility settings


## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Mahmoud Abousetta**
- GitHub: [@MahmoudAbousetta6](https://github.com/MahmoudAbousetta6)

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) team for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS
- [Radix UI](https://www.radix-ui.com/) for accessible components
- [Firebase](https://firebase.google.com/) for backend services

## 📞 Support

If you have any questions or need help:
- Open an [issue](../../issues) on GitHub
- Contact me through the [portfolio](https://portfolio-web-ten-dun.vercel.app/) contact form
- Reach out on [LinkedIn](https://www.linkedin.com/in/mahmoudabousetta/)

---

⭐ **Star this repository if you found it helpful!**
