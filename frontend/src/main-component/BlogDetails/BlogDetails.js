import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Divider,
  Chip,
  Button,
  Skeleton,
  useTheme,
  styled,
  Paper,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  CircularProgress
} from '@mui/material';
import { CalendarMonth, ArrowBack, Share, Bookmark, ExpandMore, QuestionAnswer } from '@mui/icons-material';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import parse from 'html-react-parser';
import moment from 'moment';
import Navbar from '../../components/Navbar/Navbar';
import Footer from '../../components/footer/Footer';
import { Helmet } from 'react-helmet';

const BlogHeader = styled(Box)(({ theme }) => ({
  textAlign: 'center',
  marginBottom: theme.spacing(4),
  '& h1': {
    position: 'relative',
    display: 'inline-block',
    marginBottom: theme.spacing(2),
    '&:after': {
      content: '""',
      position: 'absolute',
      bottom: -12,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 60,
      height: 3,
      backgroundColor: theme.palette.primary.main,
      borderRadius: 2
    }
  }
}));

const BlogImage = styled('img')(({ theme }) => ({
  width: '100%',
  maxHeight: '500px',
  objectFit: 'cover',
  borderRadius: '12px',
  margin: theme.spacing(4, 0),
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
  transition: 'transform 0.3s ease',
  '&:hover': {
    transform: 'scale(1.01)'
  }
}));

const FAQSection = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(6),
  padding: theme.spacing(4),
  backgroundColor: theme.palette.mode === 'dark' ? 
    'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
  borderRadius: '12px',
  border: `1px solid ${theme.palette.divider}`
}));

const FAQAccordion = styled(Accordion)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  borderRadius: '8px !important',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  '&:before': {
    display: 'none'
  },
  '&.Mui-expanded': {
    marginBottom: theme.spacing(2)
  }
}));

// Custom styles for parsed HTML content
const BlogContentStyles = styled(Box)(({ theme }) => ({
  // General content styling
  '& h2, & h3, & h4': {
    color: theme.palette.text.primary,
    fontWeight: 600,
    lineHeight: 1.3,
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(2)
  },
  
  '& h2': {
    fontSize: '1.8rem',
    borderBottom: `2px solid ${theme.palette.primary.light}`,
    paddingBottom: '8px'
  },
  
  '& h3': {
    fontSize: '1.5rem'
  },
  
  '& h4': {
    fontSize: '1.3rem'
  },
  
  '& p': {
    marginBottom: theme.spacing(3),
    lineHeight: 1.8,
    fontSize: '1.1rem',
    color: theme.palette.text.secondary
  },
  
  // Image styling
  '& img': {
    maxWidth: '100%',
    height: 'auto',
    margin: `${theme.spacing(4)} 0`,
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
    display: 'block'
  },
  
  // Blockquote styling
  '& blockquote': {
    borderLeft: `3px solid ${theme.palette.primary.main}`,
    paddingLeft: theme.spacing(3),
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
    margin: `${theme.spacing(4)} 0`,
    fontStyle: 'italic',
    backgroundColor: theme.palette.mode === 'dark' ? 
      'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
    borderRadius: '0 8px 8px 0',
    '& p': {
      marginBottom: 0,
      color: theme.palette.text.primary
    }
  },
  
  // List styling - FIXED FOR BULLETS
  '& ul, & ol': {
    margin: `${theme.spacing(3)} 0`,
    paddingLeft: theme.spacing(4),
    '& li': {
      marginBottom: theme.spacing(1.5),
      lineHeight: 1.8,
      fontSize: '1.1rem',
      color: theme.palette.text.secondary,
      position: 'relative',
      paddingLeft: theme.spacing(2)
    }
  },
  
  // Unordered list (bullet points) specific styling
  '& ul': {
    listStyleType: 'none',
    '& li': {
      '&::before': {
        content: '"•"',
        position: 'absolute',
        left: 0,
        color: theme.palette.primary.main,
        fontWeight: 'bold',
        fontSize: '1.2rem'
      }
    }
  },
  
  // Ordered list (numbered) specific styling

  
  // Nested list styling
  '& ul ul, & ol ol, & ul ol, & ol ul': {
    marginTop: theme.spacing(1),
    marginBottom: theme.spacing(1),
    paddingLeft: theme.spacing(3)
  },
  
  '& ul ul li::before': {
    content: '"○"'
  },
  
  '& ul ol li::before': {
    content: 'counter(item) "."'
  },
  
  // Link styling
  '& a': {
    color: theme.palette.primary.main,
    textDecoration: 'none',
    fontWeight: 500,
    '&:hover': {
      textDecoration: 'underline'
    }
  },
  
  // Table styling
  '& table': {
    width: '100%',
    borderCollapse: 'collapse',
    margin: `${theme.spacing(4)} 0`,
    overflowX: 'auto',
    display: 'block'
  },
  
  '& th, & td': {
    border: `1px solid ${theme.palette.divider}`,
    padding: theme.spacing(1.5),
    textAlign: 'left'
  },
  
  '& th': {
    backgroundColor: theme.palette.mode === 'dark' ? 
      'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
    fontWeight: 600
  },
  
  // Code block styling
  '& pre, & code': {
    backgroundColor: theme.palette.mode === 'dark' ? 
      'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)',
    borderRadius: '4px',
    padding: theme.spacing(1),
    fontFamily: 'monospace',
    fontSize: '0.9rem',
    overflowX: 'auto'
  },
  
  '& pre': {
    padding: theme.spacing(2),
    margin: `${theme.spacing(3)} 0`
  },
  
  // Inline elements
  '& strong, & b': {
    fontWeight: 700,
    color: theme.palette.text.primary
  },
  
  '& em, & i': {
    fontStyle: 'italic'
  },
  
  // Horizontal rule
  '& hr': {
    border: 'none',
    borderTop: `1px solid ${theme.palette.divider}`,
    margin: `${theme.spacing(4)} 0`
  }
}));

// Structured Data Component
const StructuredData = ({ blog, metaDescription, metaImage, canonicalUrl }) => {
  if (!blog) return null;
  
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": blog.title,
    "description": metaDescription,
    "image": metaImage,
    "datePublished": blog.createdAt,
    "dateModified": blog.updatedAt || blog.createdAt,
    "author": {
      "@type": "Organization",
      "name": blog.author || "CollegeForm"
    },
    "publisher": {
      "@type": "Organization",
      "name": "CollegeForm",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.collegeforms.in/logo.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": canonicalUrl
    }
  };

  return (
    <script 
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
};

const BlogDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [expandedFAQ, setExpandedFAQ] = useState(false);
  const [ssrData, setSsrData] = useState(null);
  const [error, setError] = useState(null);
  const API_URL = "https://www.collegeforms.in";
  
  // Check for SSR data on component mount
  useEffect(() => {
    // Check if SSR data is available in window object
    if (window.__INITIAL_BLOG__ && window.__INITIAL_BLOG__.slug === slug) {
      console.log('✅ Using SSR initial data');
      setSsrData(window.__INITIAL_BLOG__);
      setBlog(window.__INITIAL_BLOG__);
      setLoading(false);
      
      // Clear SSR data after use
      setTimeout(() => {
        window.__INITIAL_BLOG__ = null;
      }, 100);
      
      // Hide SSR content after React loads
      const ssrElements = document.querySelectorAll('.ssr-content');
      ssrElements.forEach(el => {
        if (el.parentNode) {
          el.style.display = 'none';
        }
      });
      
      // Fetch related blogs
      fetchRelatedBlogs(window.__INITIAL_BLOG__.category, window.__INITIAL_BLOG__._id);
      
      return;
    }
    
    // If no SSR data, fetch from API
    fetchBlogData();
  }, [slug]);

  const fetchBlogData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log(`📡 Fetching blog from API: ${slug}`);
      
      const response = await axios.get(`${API_URL}/api/blogs/${slug}`);
      
      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || 'Blog not found');
      }
      
      const blogData = response.data.blog;
      if (!blogData) {
        throw new Error('Blog data not found');
      }
      
      setBlog(blogData);
      fetchRelatedBlogs(blogData.category, blogData._id);
    } catch (error) {
      console.error('Error fetching blog:', error);
      setError(error.message || 'Failed to load blog');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedBlogs = async (category, excludeId) => {
    try {
      const response = await axios.get(`${API_URL}/api/blogs`, {
        params: {
          category: category,
          status: 'published',
          limit: 3
        }
      });
      
      if (response.data && response.data.success) {
        const blogs = response.data.blogs || [];
        const filteredBlogs = Array.isArray(blogs) 
          ? blogs.filter(b => b._id !== excludeId && b.slug !== slug)
          : [];
        setRelatedBlogs(filteredBlogs);
      }
    } catch (err) {
      console.error('Error fetching related blogs:', err);
      setRelatedBlogs([]);
    }
  };

  // Handle FAQ accordion expansion
  const handleFAQChange = (panel) => (event, isExpanded) => {
    setExpandedFAQ(isExpanded ? panel : false);
  };

  // Function to generate meta description from content
  const generateMetaDescription = (content, maxLength = 160) => {
    if (!content || typeof content !== 'string') return '';
    
    const plainText = content.replace(/<[^>]*>/g, '');
    
    if (plainText.length <= maxLength) return plainText;
    
    return plainText.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
  };

  // Function to generate meta title
  const generateMetaTitle = (title, siteName = 'CollegeForm') => {
    return `${title} | ${siteName}`;
  };

  // Dynamic meta tags based on blog data
  const metaTitle = blog ? generateMetaTitle(blog.title) : 'Blog | CollegeForm';
  const metaDescription = blog && blog.content 
    ? generateMetaDescription(blog.content) 
    : 'Read our latest blog posts and articles about education, colleges, and career guidance.';
  const metaImage = blog?.image 
    ? (blog.image.startsWith('http') ? blog.image : `${API_URL}${blog.image}`)
    : `${API_URL}/default-blog-image.jpg`;
  // Was: `window.location.href`, which echoes back whatever the browser bar
  // shows (http vs https, with/without www, query strings like ?utm_source=...,
  // missing trailing slash). That made every blog post declare a different
  // "canonical" URL depending on how the visitor arrived, which is exactly
  // what causes Google to see duplicate/conflicting canonicals for the same
  // page. Canonical must always be one fixed, clean URL per page.
  const canonicalUrl = `https://www.collegeforms.in/blogs/${slug}/`;

  // Hide SSR content when React component mounts
  useEffect(() => {
    if (blog && !loading) {
      const ssrElements = document.querySelectorAll('.ssr-content, .ssr-header, .ssr-image, .ssr-body');
      ssrElements.forEach(el => {
        if (el.parentNode) {
          el.style.opacity = '0';
          el.style.transition = 'opacity 0.3s ease';
          setTimeout(() => {
            el.style.display = 'none';
          }, 300);
        }
      });
    }
  }, [blog, loading]);

  if (loading && !ssrData) {
    return (
      <>
        <Helmet>
          <title>Loading... | CollegeForm</title>
          <meta name="description" content="Loading blog content..." />
        </Helmet>
        <Navbar hclass={'wpo-header-style-4'}/>
        <Container maxWidth="md" sx={{ py: 6 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
          <Skeleton variant="rectangular" width="60%" height={48} sx={{ mb: 4, mx: 'auto' }} />
          <Skeleton variant="rectangular" width="40%" height={24} sx={{ mb: 6, mx: 'auto' }} />
          <Skeleton variant="rectangular" height={400} sx={{ mb: 4, borderRadius: '12px' }} />
          
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} width="100%" height={24} sx={{ mb: 2, borderRadius: '4px' }} />
          ))}
        </Container>
        <Footer/>
      </>
    );
  }

  if (error || !blog) {
    return (
      <>
        <Helmet>
          <title>Blog Not Found | CollegeForm</title>
          <meta name="description" content="The requested blog post was not found." />
        </Helmet>
        <Navbar hclass={'wpo-header-style-4'}/>
        <Container maxWidth="md" sx={{ py: 6, textAlign: 'center' }}>
          <Alert severity="error" sx={{ mb: 4 }}>
            {error || 'Blog not found or has been removed.'}
          </Alert>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            Blog Not Found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            The blog you're looking for doesn't exist or may have been removed.
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<ArrowBack />}
            onClick={() => navigate(-1)}
            sx={{ px: 4, py: 1.5, borderRadius: '8px' }}
          >
            Go Back
          </Button>
        </Container>
        <Footer/>
      </>
    );
  }

  // Ensure content is a string before parsing
  const blogContent = typeof blog.content === 'string' ? blog.content : '';
  const parsedContent = blogContent ? parse(blogContent) : null;

  return (
    <>
      <Helmet>
        {/* Primary Meta Tags */}
        <title>{metaTitle}</title>
        <meta name="title" content={metaTitle} />
        <meta name="description" content={metaDescription} />
        <meta name="keywords" content={`${blog.category}, education, college, career, ${blog.tags ? blog.tags.join(', ') : ''}`} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:image" content={metaImage} />
        <meta property="og:site_name" content="CollegeForm" />
        <meta property="article:published_time" content={blog.createdAt} />
        <meta property="article:modified_time" content={blog.updatedAt || blog.createdAt} />
        <meta property="article:author" content={blog.author || 'CollegeForm'} />
        <meta property="article:section" content={blog.category} />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={canonicalUrl} />
        <meta property="twitter:title" content={metaTitle} />
        <meta property="twitter:description" content={metaDescription} />
        <meta property="twitter:image" content={metaImage} />
        
        {/* Additional Meta Tags */}
        <link rel="canonical" href={canonicalUrl} />
        <meta name="author" content={blog.author || 'CollegeForm'} />
        <meta name="publish_date" property="og:publish_date" content={blog.createdAt} />
        <meta name="robots" content="index, follow" />
      </Helmet>

      {/* Structured Data JSON-LD */}
      <StructuredData 
        blog={blog}
        metaDescription={metaDescription}
        metaImage={metaImage}
        canonicalUrl={canonicalUrl}
      />

      <Navbar hclass={'wpo-header-style-4'}/>
      
      <Container maxWidth="md" sx={{ py: 6 }}>
        <BlogHeader>
          <Typography 
            variant="h2" 
            component="h1" 
            gutterBottom
            sx={{ 
              fontWeight: 700,
              fontSize: { xs: '2rem', md: '2.5rem' },
              lineHeight: 1.3
            }}
          >
            {blog.title || 'Untitled Blog'}
          </Typography>
          <Typography 
            variant="subtitle1" 
            color="text.secondary"
            sx={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            <CalendarMonth fontSize="small" />
            {blog.createdAt ? moment(blog.createdAt).format('MMMM D, YYYY') : 'Unknown date'}
            {blog.author && (
              <>
                <span>•</span>
                <span>By {blog.author}</span>
              </>
            )}
            {blog.views > 0 && (
              <>
                <span>•</span>
                <span>{blog.views.toLocaleString()} views</span>
              </>
            )}
          </Typography>
        </BlogHeader>

        {blog.image && (
          <BlogImage 
            src={blog.image.startsWith('http') ? blog.image : `${API_URL}${blog.image}`} 
            alt={blog.title || 'Blog image'}
            loading="lazy"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        )}

        <Box sx={{ 
          display: 'flex', 
          gap: 2, 
          mb: 4,
          justifyContent: 'center',
          flexWrap: 'wrap'
        }}>
          <Button 
            variant="outlined" 
            startIcon={<Share />}
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: blog.title,
                  text: metaDescription,
                  url: window.location.href,
                });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Link copied to clipboard!');
              }
            }}
            sx={{
              px: 3,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 500,
              borderWidth: '1.5px',
              '&:hover': {
                borderWidth: '1.5px'
              }
            }}
          >
            Share
          </Button>
          <Button 
            variant="outlined" 
            startIcon={<Bookmark />}
            onClick={() => {
              try {
                const savedBlogs = JSON.parse(localStorage.getItem('savedBlogs') || '[]');
                if (!savedBlogs.find(b => b._id === blog._id)) {
                  savedBlogs.push({
                    _id: blog._id,
                    title: blog.title,
                    slug: blog.slug,
                    savedAt: new Date().toISOString()
                  });
                  localStorage.setItem('savedBlogs', JSON.stringify(savedBlogs));
                  alert('Blog saved for later!');
                } else {
                  alert('Already saved!');
                }
              } catch (e) {
                console.error('Error saving blog:', e);
                alert('Error saving blog');
              }
            }}
            sx={{
              px: 3,
              py: 1,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 500,
              borderWidth: '1.5px',
              '&:hover': {
                borderWidth: '1.5px'
              }
            }}
          >
            Save for Later
          </Button>
        </Box>

        {/* Blog Content Section with custom styling */}
        <BlogContentStyles>
          {parsedContent || (
            <Alert severity="info">
              No content available for this blog.
            </Alert>
          )}
        </BlogContentStyles>

        {/* FAQ Section */}
        {blog.faqs && Array.isArray(blog.faqs) && blog.faqs.length > 0 && (
          <FAQSection>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <QuestionAnswer 
                sx={{ 
                  mr: 2, 
                  color: theme.palette.primary.main,
                  fontSize: '2rem'
                }} 
              />
              <Typography 
                variant="h4" 
                component="h2"
                sx={{ 
                  fontWeight: 700,
                  color: theme.palette.text.primary
                }}
              >
                Frequently Asked Questions
              </Typography>
            </Box>
            <Typography 
              variant="body1" 
              color="text.secondary" 
              sx={{ mb: 4 }}
            >
              Find answers to common questions about this topic.
            </Typography>
            
            {blog.faqs.map((faq, index) => (
              <FAQAccordion
                key={faq._id || index}
                expanded={expandedFAQ === `faq-${index}`}
                onChange={handleFAQChange(`faq-${index}`)}
              >
                <AccordionSummary
                  expandIcon={<ExpandMore />}
                  sx={{
                    py: 2,
                    px: 3,
                    '& .MuiAccordionSummary-content': {
                      my: 1
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Chip 
                      label={(index + 1).toString().padStart(2, '0')}
                      color="primary"
                      variant="outlined"
                      size="small"
                      sx={{ minWidth: '40px' }}
                    />
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontWeight: 600,
                        fontSize: '1.1rem'
                      }}
                    >
                      {faq.question || 'Untitled FAQ'}
                    </Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ py: 3, px: 3 }}>
                  <Box sx={{ pl: 7 }}>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        lineHeight: 1.7,
                        color: theme.palette.text.secondary,
                        fontSize: '1rem'
                      }}
                    >
                      {faq.answer || 'No answer provided'}
                    </Typography>
                  </Box>
                </AccordionDetails>
              </FAQAccordion>
            ))}
          </FAQSection>
        )}

        {/* Related Blogs Section */}
        {relatedBlogs.length > 0 && (
          <>
            <Divider sx={{ 
              my: 6,
              '&:before, &:after': {
                borderColor: theme.palette.divider
              }
            }} />
            <Typography 
              variant="h4" 
              component="h2" 
              gutterBottom 
              sx={{ 
                fontWeight: 700,
                mb: 4,
                textAlign: 'center'
              }}
            >
              Related Articles
            </Typography>
            <Grid container spacing={4}>
              {relatedBlogs.map((relatedBlog) => (
                <Grid item xs={12} sm={6} md={4} key={relatedBlog._id}>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      height: '100%',
                      cursor: 'pointer',
                      p: 2,
                      borderRadius: '12px',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                        '& img': {
                          transform: 'scale(1.03)'
                        },
                        '& h3': {
                          color: theme.palette.primary.main
                        }
                      }
                    }}
                    onClick={() => navigate(`/blogs/${relatedBlog.slug}/`)}
                  >
                    <Box sx={{ 
                      overflow: 'hidden',
                      borderRadius: '8px',
                      mb: 2
                    }}>
                      <img
                        src={relatedBlog.image}
                        alt={relatedBlog.title || 'Related blog'}
                        style={{
                          width: '100%',
                          height: '180px',
                          objectFit: 'cover',
                          transition: 'transform 0.3s ease'
                        }}
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x180?text=No+Image';
                        }}
                      />
                    </Box>
                    <Typography 
                      variant="subtitle2" 
                      color="primary" 
                      gutterBottom 
                      sx={{ 
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {relatedBlog.category || 'Uncategorized'}
                    </Typography>
                    <Typography 
                      variant="h6" 
                      component="h3" 
                      gutterBottom
                      sx={{ 
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        lineHeight: 1.4,
                        mb: 1
                      }}
                    >
                      {relatedBlog.title || 'Untitled Blog'}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ 
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5
                      }}
                    >
                      <CalendarMonth fontSize="inherit" />
                      {relatedBlog.createdAt ? moment(relatedBlog.createdAt).format('MMM D, YYYY') : 'Unknown date'}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </Container>
      <Footer/>
    </>
  );
};

export default BlogDetails;