
// /var/www/collegeform/backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import connectDB from "./config/db.js";
import collegeRoutes from "./routes/collegeRoutes.js";
import bannerRoutes from "./routes/bannerRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import path from "path";
import { fileURLToPath } from 'url';
import LogoRoutes from "./routes/LogoRoutes.js";
import courseRoutes from './routes/courses.js';
import userauth from './routes/userauth.js';
import locationRoutes from './routes/locations.js';
import studentrouter from './routes/studentrouter.js';
import specializationRoutes from "./routes/specializationRoutes.js";
import priceRangeRoutes from "./routes/priceRangeRoutes.js";
import applicationRoutes from './routes/applicationRoutes.js';
import password from "./routes/password.js";
import adminUroutes from "./routes/adminUroutes.js";
import mbanner from "./routes/mbanner.js";
import blogRoutes from "./routes/blogRoutes.js";
import testSeriesRoutes from "./routes/testSeriesRoutes.js";
import adminTestSeriesRoutes from "./routes/adminTestSeriesRoutes.js";
import searchHistoryRoutes from "./routes/searchHistoryRoutes.js";
import sliderRoutes from "./routes/sliderRoutes.js";
import exams from "./routes/exams.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import documents from "./routes/documents.js";
import sitemapRouter from "./routes/sitemap.js";
import faqRoutes from "./routes/faq.js";
import upload from "./routes/upload.js";
import cartRoutes from "./routes/cartRoutes.js";
import callbackRoutes from "./routes/callbackRoutes.js";
import managexams from "./routes/managexams.js";
import examEnquiryRoutes from "./routes/examenquiry.js";
import bannerEnquiryRoutes from './routes/bannerEnquiries.js';
import offerRoutes from './routes/offerRoutes.js';
import coachingAuthRoutes from './routes/coachingAuthRoutes.js';
import coachingLeadRoutes from './routes/coachingLeadRoutes.js';
import leadScoringRoutes from './routes/leadScoringRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import adminCoachingRoutes from './routes/adminCoachingRoutes.js';

import { startCleanupService } from './services/cleanupService.js';
import { blogCanonicalFix, seoMiddleware, debugSeoMiddleware } from './middleware/seoMiddleware.js';
import { canonicalRedirectMiddleware } from './middleware/canonicalRedirect.js';

// Load environment variables
dotenv.config();

// Database connection
connectDB();
startCleanupService();

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Enhanced CORS configuration
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3036",
  "https://collegeforms.in",
  "https://www.collegeforms.in",
  "https://limitless-olivedrab-salmon-59.hostingersite.com",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.some(allowed =>
      origin === allowed ||
      origin.startsWith(allowed) ||
      new RegExp(`^https?://(.*\.)?${allowed.replace(/^https?:\/\//, '')}$`).test(origin)
    )) {
      callback(null, true);
    } else {
      console.warn(`Blocked by CORS: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
    "Access-Control-Request-Method",
    "Access-Control-Request-Headers",
    "X-CSRF-Token"
  ],
  exposedHeaders: [
    "Content-Range",
    "X-Content-Range",
    "Content-Disposition",
    "Authorization",
    "X-Total-Count"
  ],
  maxAge: 86400,
  preflightContinue: false,
  optionsSuccessStatus: 204
};

// =============================================
// MIDDLEWARE ORDER — BILKUL MAT BADALNA !!
// =============================================

// 1. CORS
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// 2. Body parser
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({
  extended: true,
  limit: '50mb',
  parameterLimit: 100000
}));

// 3. Sirf uploads ke liye static (images, files)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 4. ✅ SEO MIDDLEWARE SABSE PEHLE — React static se PEHLE
//    Googlebot yahan pakda jaata hai aur sahi HTML milta hai
app.use(blogCanonicalFix);
app.use(canonicalRedirectMiddleware);
app.use(seoMiddleware);

// 5. Debug endpoint
app.get('/debug-seo', debugSeoMiddleware);

// 6. Health check endpoints
app.get("/start", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
app.get("/ping", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    service: "College Forms API",
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 7. Sitemap route
app.use('/', sitemapRouter);

// 8. API Routes
app.use("/api/colleges", collegeRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/slider", sliderRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/upload", upload);
app.use("/api/cart", cartRoutes);
app.use("/api/documents", documents);
app.use("/api/tests", testSeriesRoutes);
app.use("/api/admin/tests", adminTestSeriesRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/exams", exams);
app.use("/api/courses", courseRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/logos", LogoRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/mbanner", mbanner);
app.use('/api/specializations', specializationRoutes);
app.use('/api/priceRanges', priceRangeRoutes);
app.use("/api/auth", userauth);
app.use("/api", password);
app.use("/api/admin", adminUroutes);
app.use('/api/students', studentrouter);
app.use("/api/search", searchHistoryRoutes);
app.use("/api/faqs", faqRoutes);
app.use("/api/callbacks", callbackRoutes);
app.use("/api/managexams", managexams);
app.use('/api', examEnquiryRoutes);
app.use('/api/banner-enquiries', bannerEnquiryRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/coaching', coachingAuthRoutes);
app.use('/api/coaching', coachingLeadRoutes);
app.use('/api/leads', leadScoringRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin', adminCoachingRoutes);

// 9. ✅ React build — Normal users ke liye (bots yahan tak nahi aate)
app.use(express.static(path.join(__dirname, "build")));

// 10. Catch-all — React app serve karo
app.get("*", (req, res) => {
  const indexPath = path.join(__dirname, "build/index.html");
  res.sendFile(indexPath);
});

// 11. Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: 'CORS Policy',
      message:               'Cross-origin requests are not allowed from this domain',
      allowedOrigins
    });
  }
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
  });
});

// 12. 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `The requested resource ${req.originalUrl} was not found`
  });
});

// Server start
const PORT = process.env.PORT || 5000;
const ENV = process.env.NODE_ENV || 'development';

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running in ${ENV} mode on port ${PORT}`);
  console.log(`🌐 Allowed CORS origins: ${allowedOrigins.join(', ')}`);
  console.log(`🗺️  Sitemap available at: /sitemap.xml`);
  console.log(`🤖 SEO Bot detection: ENABLED`);
  console.log(`🎯 SEO middleware is now BEFORE React static — bots will get proper HTML`);
});