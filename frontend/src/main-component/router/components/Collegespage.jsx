import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { 
  Slider, 
  CircularProgress, 
  Button, 
  Accordion, 
  AccordionSummary, 
  AccordionDetails, 
  useMediaQuery, 
  useTheme,
  Chip,
  Breadcrumbs,
  Link,
  Typography,
  TextField,
  InputAdornment
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SearchIcon from "@mui/icons-material/Search";
import ApplyNowModal from "./ApplyNowModal";
import CollegeCard from "./CollegeCard";
import Navbar from "../../../components/Navbar/Navbar";
import Footer from "../../../components/footer/Footer";
import "./filters.css";
import { Helmet } from "react-helmet";
import BannerRow from "./SimpleBannerRow";
import SEO from "./SEO";
const Collegespage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]);
  const [visibleColleges, setVisibleColleges] = useState(7);
  const [loading, setLoading] = useState(true);
  const [priceRange, setPriceRange] = useState([0, 40]);
  const [minMaxRange, setMinMaxRange] = useState([0, 40]);
  const [filters, setFilters] = useState({
    courses: "", // Single course selection
    locations: [],
    specialization: [],
    levels: [],
  });
   const { slug } = useParams();
  // NOTE: This is the /colleges LISTING page, not a single college page.
  // It was previously using useCollegeSEO() (built for /college/:slug detail
  // pages) which needs a `slug` route param that doesn't exist here, so it
  // always fell back to generic/empty meta tags. Using fixed listing-page
  // SEO values instead, matching what the backend already serves for this URL.
  const title = "Best Colleges in India - Top Engineering, Medical, Management Colleges | College Forms";
  const description = "Find and compare the best colleges in India. Explore top engineering, medical, management, arts colleges with fee structure, placement records, admission process, and exclusive discounts.";
  const canonical = "/colleges/";
  const ogImage = undefined;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Best Colleges in India",
    "description": description,
    "url": "https://www.collegeforms.in/colleges/"
  };

  const [filterOptions, setFilterOptions] = useState({
    courses: [],
    locations: [],
    allSpecializations: [],
    filteredSpecializations: [],
  });
  const [searchTerms, setSearchTerms] = useState({
    courses: "",
    locations: "",
    specialization: "",
  });
  const [cartItems, setCartItems] = useState([]);

  // AI Recommendations rail — only for logged-in students, only fetched
  // once, and it fails silently: if the recommendation API errors out for
  // any reason, this section just doesn't render. It should never be able
  // to break the rest of the listing page.
  const [recommendedColleges, setRecommendedColleges] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const API_URL = "https://www.collegeforms.in";  

  // Fetch AI recommendations once, on mount, only if the student is logged in.
  useEffect(() => {
    const fetchRecommendations = async () => {
      const userToken = localStorage.getItem("userToken");
      const userInfoRaw = localStorage.getItem("userInfo");
      if (!userToken || !userInfoRaw) return;

      let userId;
      try {
        // userInfo stores the field as "id", not "_id" — confirmed via
        // console: {"id":"...", "name":"...", ...}. Falling back to _id too
        // just in case a different login flow ever stores it that way.
        const parsedUser = JSON.parse(userInfoRaw);
        userId = parsedUser?.id || parsedUser?._id;
      } catch (e) {
        return;
      }
      if (!userId) return;

      setLoadingRecommendations(true);
      try {
        const response = await axios.get(`${API_URL}/api/recommendations/${userId}?limit=4`);
        setRecommendedColleges(response.data.recommendations || []);
      } catch (error) {
        // Silent failure by design — recommendations are a bonus, not a
        // requirement, and should never surface an error to the student.
        console.error("Could not load recommendations:", error.message);
      } finally {
        setLoadingRecommendations(false);
      }
    };
    fetchRecommendations();
  }, []);

  const { city, collegeType } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  console.log("Search Params:", Object.fromEntries(searchParams.entries()));
  
  const searchTerm = searchParams.get('search');
  console.log("Search Term:", searchTerm);
  
  const courseFilter = searchParams.get('course');
  const specializationFilter = searchParams.get('specialization');
  const currentCityFilter = searchParams.get('currentCity');
  const preferredCityFilter = searchParams.get('preferredCity');
  const examFilter = searchParams.get('exam');
  const levelFilter = searchParams.get('level');
  const levelTypeFilter = searchParams.get('levelType');

  const handleApplyNowClick = (college) => {
    setSelectedCollege(college);
    setIsModalOpen(true);
  };

  const handleAddToCart = (college, courseName) => {
    if (!filters.courses) {
      alert("Please select a course first to add to cart");
      return;
    }

    const coursePricing = college.coursePricing?.find(course => course.courseName === courseName);
    
    if (!coursePricing) return;

    const cartItem = {
      id: `${college._id}-${courseName}`,
      collegeId: college._id,
      collegeName: college.name,
      collegeLocation: college.location,
      courseName: courseName,
      originalFees: coursePricing.originalFees,
      discountedFees: coursePricing.discountedFees,
      discountPercentage: coursePricing.discountPercentage,
      duration: coursePricing.duration,
      image: college.image
    };

    setCartItems(prev => {
      const existingItemIndex = prev.findIndex(item => item.id === cartItem.id);
      if (existingItemIndex >= 0) {
        const updatedCart = [...prev];
        updatedCart[existingItemIndex] = cartItem;
        return updatedCart;
      } else {
        return [...prev, cartItem];
      }
    });

    alert(`${courseName} at ${college.name} added to cart!`);
  };

  const loadMoreColleges = () => {
    setVisibleColleges(prev => prev + 7);
  };

  const formatPrice = (lakhs) => {
    return `₹${lakhs} Lakh${lakhs !== 1 ? 's' : ''}`;
  };

  const handlePriceChange = (event, newValue) => {
    setPriceRange(newValue);
  };

  const handleFilterChange = (filterType, value) => {
    if (filterType === "courses") {
      // For courses, set single value (toggle behavior)
      const newCourseValue = filters.courses === value ? "" : value;
      setFilters(prev => ({
        ...prev,
        courses: newCourseValue
      }));
      
      // Update specializations based on selected course
      updateFilteredSpecializations(newCourseValue ? [newCourseValue] : []);
    } else {
      // For other filters, keep array behavior
      const newFilters = {
        ...filters,
        [filterType]: filters[filterType].includes(value)
          ? filters[filterType].filter(item => item !== value)
          : [...filters[filterType], value]
      };
      setFilters(newFilters);
    }
  };

  const updateFilteredSpecializations = (selectedCourses) => {
    if (!selectedCourses || selectedCourses.length === 0) {
      setFilterOptions(prev => ({
        ...prev,
        filteredSpecializations: prev.allSpecializations
      }));
      return;
    }

    const newFilteredSpecializations = [];
    filterOptions.courses.forEach(course => {
      if (selectedCourses.includes(course.name) && course.specializations) {
        course.specializations.forEach(spec => {
          const specName = typeof spec === 'object' ? spec.name : spec;
          if (specName && !newFilteredSpecializations.includes(specName)) {
            newFilteredSpecializations.push(specName);
          }
        });
      }
    });

    setFilterOptions(prev => ({
      ...prev,
      filteredSpecializations: newFilteredSpecializations
    }));
  };

  const clearFilters = () => {
    setFilters({
      courses: "", // Reset to empty string
      locations: [],
      specialization: [],
      levels: [],
    });
    setPriceRange([0, 40]);
    setSearchTerms({
      courses: "",
      locations: "",
      specialization: "",
    });
    setFilterOptions(prev => ({
      ...prev,
      filteredSpecializations: prev.allSpecializations
    }));
    navigate(`/colleges${city ? `/${city}` : ''}${collegeType ? `/${collegeType}` : ''}`);
  };

  const clearSearch = () => {
    navigate(`/colleges${city ? `/${city}` : ''}${collegeType ? `/${collegeType}` : ''}`);
  };

  const removeFilter = (filterType, value) => {
    if (filterType === "courses") {
      setFilters(prev => ({
        ...prev,
        courses: ""
      }));
      setFilterOptions(prev => ({
        ...prev,
        filteredSpecializations: prev.allSpecializations
      }));
    } else {
      handleFilterChange(filterType, value);
    }
  };

  const handleSearchChange = (filterType, value) => {
    setSearchTerms(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  // Fixed: Improved search filtering
  const applySearchFilter = (colleges, searchTerm) => {
    if (!searchTerm) return colleges;
    
    const searchLower = searchTerm.toLowerCase().trim();
    return colleges.filter(college => {
      // Search in college name
      if (college.name && college.name.toLowerCase().includes(searchLower)) {
        return true;
      }
      
      // Search in location
      if (college.location && college.location.toLowerCase().includes(searchLower)) {
        return true;
      }
      
      // Search in courses
      if (college.courses && Array.isArray(college.courses)) {
        const courseMatch = college.courses.some(course => 
          course && course.toLowerCase().includes(searchLower)
        );
        if (courseMatch) return true;
      }
      
      // Search in specializations
      if (college.specializations && Array.isArray(college.specializations)) {
        const specMatch = college.specializations.some(spec => {
          const specName = typeof spec === 'object' ? spec.name : spec;
          return specName && specName.toLowerCase().includes(searchLower);
        });
        if (specMatch) return true;
      }
      
      return false;
    });
  };

  const filterByExam = (colleges) => {
    if (!examFilter) return colleges;
    
    return colleges.filter(college => {
      if (!college.exams || !college.exams.length) return false;
      
      const exams = college.exams.map(e => e.trim().toLowerCase());
      const searchExam = examFilter.toLowerCase();
      
      return exams.some(e => e.includes(searchExam));
    });
  };

  const filterByLevel = (colleges) => {
    if (!levelFilter && !levelTypeFilter) return colleges;
    
    const levelToFilter = levelTypeFilter || levelFilter;
    if (!levelToFilter) return colleges;
    
    return colleges.filter(college => {
      if (!college.collegeType) return false;
      
      const levels = Array.isArray(college.collegeType) 
        ? college.collegeType.map(l => l.toUpperCase())
        : college.collegeType.split(',').map(l => l.trim().toUpperCase());
      
      return levels.includes(levelToFilter.toUpperCase());
    });
  };

  const filterByCity = (colleges) => {
    const cityToFilter = currentCityFilter || preferredCityFilter;
    if (!cityToFilter) return colleges;
    
    return colleges.filter(college => {
      if (!college.location) return false;
      
      const collegeLocation = college.location.toLowerCase();
      const searchLocation = cityToFilter.toLowerCase();
      
      return collegeLocation.includes(searchLocation);
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log("Fetching data...");
        
        const [collegesRes, coursesRes] = await Promise.all([
          axios.get(`${API_URL}/api/colleges`),
          axios.get(`${API_URL}/api/courses`)
        ]);

        let collegesData = collegesRes.data;
        console.log("Fetched colleges:", collegesData.length);
        console.log("Sample college:", collegesData[0]);
        
        let coursesData = coursesRes.data;

        // Filter by college type if specified
        if (collegeType && collegeType !== "all") {
          console.log("Filtering by college type:", collegeType);
          collegesData = collegesData.filter(college => {
            if (!college.collegeType) return false;
            
            const collegeTypes = Array.isArray(college.collegeType) 
              ? college.collegeType 
              : college.collegeType.split(',').map(t => t.trim().toLowerCase());
            
            return collegeTypes.includes(collegeType.toLowerCase());
          });
          
          coursesData = coursesData.filter(course => 
            course.type && course.type.toLowerCase() === collegeType.toLowerCase()
          );
          console.log("Colleges after type filter:", collegesData.length);
        }

        // Filter by city if specified
        if (city && city !== "all") {
          console.log("Filtering by city:", city);
          collegesData = collegesData.filter(college => {
            if (!college.location) return false;
            return college.location.toLowerCase() === city.toLowerCase();
          });
          console.log("Colleges after city filter:", collegesData.length);
        }

        // Apply URL parameter filters
        const newFilters = {
          courses: "",
          locations: [],
          specialization: [],
          levels: [],
        };

        if (courseFilter) {
          newFilters.courses = courseFilter;
          console.log("Setting course filter from URL:", courseFilter);
        }

        if (specializationFilter) {
          newFilters.specialization = [specializationFilter];
        }

        const cityFilter = currentCityFilter || preferredCityFilter;
        if (cityFilter) {
          newFilters.locations = [cityFilter];
        }

        if (levelFilter || levelTypeFilter) {
          const levelToSet = levelTypeFilter || levelFilter;
          newFilters.levels = [levelToSet.toUpperCase()];
        }

        setFilters(newFilters);
        console.log("Set filters:", newFilters);

        // Calculate min/max fees
        const fees = collegesData
          .map(college => {
            // Convert fees to lakhs if they are in actual rupees
            let fee = college.minFees || 0;
            // If fees are in rupees (like 200000), convert to lakhs (2.0)
            if (fee > 100000) {
              return fee / 100000;
            }
            return fee;
          })
          .filter(fee => !isNaN(fee));

        console.log("Calculated fees:", fees);
        
        if (fees.length > 0) {
          const min = Math.max(0, Math.min(...fees));
          const max = Math.min(40, Math.max(...fees));
          console.log("Min/Max fees:", min, max);
          setMinMaxRange([min, max]);
          setPriceRange([min, max]);
        } else {
          setMinMaxRange([0, 40]);
          setPriceRange([0, 40]);
        }

        setColleges(collegesData);
        setFilteredColleges(collegesData);
        console.log("Initial filtered colleges:", collegesData.length);

        // Fetch locations and prepare filter options
        const locationsRes = await axios.get(`${API_URL}/api/locations`);
        
        const allSpecializations = [];
        coursesData.forEach(course => {
          if (course.specializations && Array.isArray(course.specializations)) {
            course.specializations.forEach(spec => {
              const specName = typeof spec === 'object' ? spec.name : spec;
              if (specName && !allSpecializations.includes(specName)) {
                allSpecializations.push(specName);
              }
            });
          }
        });

        setFilterOptions({
          courses: coursesData,
          locations: locationsRes.data,
          allSpecializations: allSpecializations,
          filteredSpecializations: allSpecializations,
        });

        // Apply search filter immediately if search term exists
        if (searchTerm) {
          console.log("Applying initial search filter for:", searchTerm);
          const searchResults = applySearchFilter(collegesData, searchTerm);
          setFilteredColleges(searchResults);
          console.log("Search results:", searchResults.length);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, [collegeType, city, courseFilter, specializationFilter, currentCityFilter, preferredCityFilter, examFilter, levelFilter, levelTypeFilter, searchTerm]);

  useEffect(() => {
    let results = [...colleges];
    console.log("Starting with", results.length, "colleges");

    // Apply all filters in sequence
    results = filterByExam(results);
    console.log("After exam filter:", results.length);

    results = filterByLevel(results);
    console.log("After level filter:", results.length);

    results = filterByCity(results);
    console.log("After city filter:", results.length);

    // Apply search filter
    if (searchTerm) {
      results = applySearchFilter(results, searchTerm);
      console.log("After search filter for", searchTerm, ":", results.length);
    }

    // Apply other filters
    if (filters.courses) {
      const courseFilterLower = filters.courses.toLowerCase();
      results = results.filter(college => {
        if (!college.courses || !Array.isArray(college.courses)) return false;
        
        return college.courses.some(course => {
          const courseName = course?.toLowerCase();
          return courseName && courseName.includes(courseFilterLower);
        });
      });
      console.log("After course filter:", results.length);
    }

    if (filters.locations.length > 0) {
      results = results.filter(college =>
        filters.locations.some(loc => {
          const collegeLocation = college.location?.toLowerCase();
          const filterLocation = loc.toLowerCase();
          return collegeLocation && collegeLocation.includes(filterLocation);
        })
      );
      console.log("After location filter:", results.length);
    }

    if (filters.specialization.length > 0) {
      results = results.filter(college =>
        college.specializations?.some(spec => {
          const specName = typeof spec === 'object' ? spec.name : spec;
          return filters.specialization.includes(specName);
        })
      );
      console.log("After specialization filter:", results.length);
    }

    if (filters.levels.length > 0) {
      results = results.filter(college => {
        if (!college.collegeType) return false;
        
        const collegeLevels = Array.isArray(college.collegeType) 
          ? college.collegeType.map(l => l.toUpperCase())
          : college.collegeType.split(',').map(l => l.trim().toUpperCase());
        
        return filters.levels.some(level => collegeLevels.includes(level));
      });
      console.log("After levels filter:", results.length);
    }

    // Apply price filter
    results = results.filter(college => {
      let collegeFee = college.minFees || 0;
      // Convert to lakhs if needed
      if (collegeFee > 100000) {
        collegeFee = collegeFee / 100000;
      }
      return collegeFee >= priceRange[0] && collegeFee <= priceRange[1];
    });
    console.log("After price filter:", results.length);

    setFilteredColleges(results);
    console.log("Final filtered colleges:", results.length);
  }, [filters, colleges, priceRange, searchTerm, examFilter, levelFilter, levelTypeFilter, currentCityFilter, preferredCityFilter]);

  const renderCheckboxes = (type) => {
    let items = [];
    
    if (type === "specialization") {
      items = filterOptions.filteredSpecializations;
    } else {
      items = filterOptions[type] || [];
    }
    
    const filteredItems = items.filter(item => {
      const itemName = (item.name || item).replace(/\./g, '');
      const searchTerm = searchTerms[type].replace(/\./g, '');
      return itemName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    filteredItems.sort((a, b) => {
      const aName = (a.name || a).replace(/\./g, '');
      const bName = (b.name || b).replace(/\./g, '');
      const searchTerm = searchTerms[type].replace(/\./g, '');

      const aStartsWith = aName.toLowerCase().startsWith(searchTerm.toLowerCase());
      const bStartsWith = bName.toLowerCase().startsWith(searchTerm.toLowerCase());

      if (aStartsWith && !bStartsWith) return -1;
      if (!aStartsWith && bStartsWith) return 1;
      return aName.localeCompare(bName);
    });

    return filteredItems.map((item) => {
      const itemName = item.name || item;
      if (!itemName) return null;

      if (type === "courses") {
        return (
          <div className="col-12" key={item._id || itemName}>
            <div className="form-check">
              <input
                className="form-check-input"
                id={`${type}-${itemName}`}
                type="radio"
                name="course-selection"
                checked={filters.courses === itemName}
                onChange={() => handleFilterChange(type, itemName)}
              />
              <label className="form-check-label pt-1" htmlFor={`${type}-${itemName}`}>
                {itemName}
              </label>
            </div>
          </div>
        );
      } else {
        return (
          <div className="col-12" key={item._id || itemName}>
            <div className="form-check">
              <input
                className="form-check-input"
                id={`${type}-${itemName}`}
                type="checkbox"
                checked={filters[type].includes(itemName)}
                onChange={() => handleFilterChange(type, itemName)}
              />
              <label className="form-check-label pt-1" htmlFor={`${type}-${itemName}`}>
                {itemName}
              </label>
            </div>
          </div>
        );
      }
    }).filter(Boolean);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (priceRange[0] !== minMaxRange[0] || priceRange[1] !== minMaxRange[1]) count++;
    count += (filters.courses ? 1 : 0) + filters.locations.length + filters.specialization.length + filters.levels.length;
    return count;
  };

  // Recommendation API returns lightweight summaries (name/slug/score), not
  // full college documents — CollegeCard needs the full object (image,
  // courses, fees) to render correctly, so match each recommendation back
  // to the full college record we already have loaded in `colleges`.
  const recommendedFullColleges = recommendedColleges
    .map((rec) => colleges.find((c) => c._id === rec.collegeId))
    .filter(Boolean);

  return (
    <>
         <SEO
        title={title}
        description={description}
        canonical={canonical}
        ogImage={ogImage}
        ogType="article"
        structuredData={structuredData}
      />
      

      <Navbar />
      <BannerRow category={'Default'} />
      <div className="colleges-page">
        <div className="container">
          {/* AI Recommended For You — only when logged in, has results, and
              the student isn't already deep in a filtered search (keeps the
              page from feeling cluttered while they're actively narrowing down). */}
          {recommendedFullColleges.length > 0 && getActiveFiltersCount() === 0 && !searchTerm && (
            <div className="mb-4" style={{ background: '#F7F8FA', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '20px' }}>
              <h6 style={{ color: '#0B5FBA', fontWeight: 700, marginBottom: '4px' }}>
                ⭐ Recommended For You
              </h6>
              <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '16px' }}>
                Based on your searches and profile
              </p>
              {recommendedFullColleges.map((college) => (
                <CollegeCard
                  key={`rec-${college._id}`}
                  college={college}
                  onApplyClick={handleApplyNowClick}
                  onAddToCart={(courseName) => handleAddToCart(college, courseName)}
                  selectedCourse={filters.courses}
                />
              ))}
            </div>
          )}

          <div className="breadcrumb-section mb-4">
            <Breadcrumbs aria-label="breadcrumb" className="py-3">
              <Link color="inherit" href="/">
                Home
              </Link>
              <Link color="inherit" href="/colleges/">
                Colleges
              </Link>
              {city && city !== "all" && (
                <Link color="inherit" href={`/colleges/${city}`}>
                  {city.charAt(0).toUpperCase() + city.slice(1)}
                </Link>
              )}
              {collegeType && collegeType !== "all" && (
                <Typography color="textPrimary">
                  {collegeType.toUpperCase()}
                </Typography>
              )}
            </Breadcrumbs>
            <Typography variant="h5" component="h1" className="mb-2" sx={{ color: '#1A1D29', fontWeight: 700 }}>
              {collegeType ? `${collegeType.toUpperCase()} Colleges` : "All Colleges"}
              {city && city !== "all" && ` in ${city.charAt(0).toUpperCase() + city.slice(1)}`}
              {(currentCityFilter || preferredCityFilter) && ` near ${currentCityFilter || preferredCityFilter}`}
              {levelFilter && ` (${levelFilter.toUpperCase()})`}
            </Typography>
            <Typography variant="subtitle1" sx={{ color: '#6B7280' }}>
              List of Top Colleges based on 2024 Ranking
            </Typography>
          </div>

          <div className="row">
            <div className="col-md-3">
              <div className="px-0 pb-2 rounded-2 " >
                <Accordion 
                  className="d-none"
                  defaultExpanded={!isMobile}
                  sx={{ mb: 2, borderRadius: '10px', border: '1px solid #E5E7EB', boxShadow: 'none', '&:before': { display: 'none' } }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <div className="d-flex justify-content-between w-100">
                      <h6 className="mt-3">Level</h6>
                    </div>
                  </AccordionSummary>
                  <AccordionDetails>
                    <div className="row">
                      <div className="col-12">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            id="level-ug"
                            type="checkbox"
                            checked={filters.levels.includes("UG")}
                            onChange={() => handleFilterChange("levels", "UG")}
                          />
                          <label className="form-check-label pt-1" htmlFor="level-ug">
                            Undergraduate (UG)
                          </label>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            id="level-pg"
                            type="checkbox"
                            checked={filters.levels.includes("PG")}
                            onChange={() => handleFilterChange("levels", "PG")}
                          />
                          <label className="form-check-label pt-1" htmlFor="level-pg">
                            Postgraduate (PG)
                          </label>
                        </div>
                      </div>
                    </div>
                  </AccordionDetails>
                </Accordion>

                <Accordion 
                  defaultExpanded={!isMobile}
                  sx={{ mb: 2, borderRadius: '10px', border: '1px solid #E5E7EB', boxShadow: 'none', '&:before': { display: 'none' } }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <div className="d-flex justify-content-between w-100">
                      <h6 className="mt-3">Location</h6>
                    </div>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Search locations..."
                      value={searchTerms.locations}
                      onChange={(e) => handleSearchChange("locations", e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{ mb: 2 }}
                    />
                    <div className="row" style={{ maxHeight: 300, overflowY: "auto" }}>
                      {renderCheckboxes("locations")}
                    </div>
                  </AccordionDetails>
                </Accordion>

                <Accordion 
                  defaultExpanded={!isMobile}
                  sx={{ mb: 2, borderRadius: '10px', border: '1px solid #E5E7EB', boxShadow: 'none', '&:before': { display: 'none' } }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <div className="d-flex justify-content-between w-100">
                      <h6 className="pt-2">Course</h6>
                    </div>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Search courses..."
                      value={searchTerms.courses}
                      onChange={(e) => handleSearchChange("courses", e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{ mb: 2 }}
                    />
                    <div className="row" style={{ maxHeight: 300, overflowY: "auto" }}>
                      {renderCheckboxes("courses")}
                    </div>
                  </AccordionDetails>
                </Accordion>

                <Accordion 
                  defaultExpanded={!isMobile}
                  sx={{ mb: 2, borderRadius: '10px', border: '1px solid #E5E7EB', boxShadow: 'none', '&:before': { display: 'none' } }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <div className="d-flex justify-content-between w-100">
                      <h6 className="mt-3">Specialization</h6>
                    </div>
                  </AccordionSummary>
                  <AccordionDetails>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Search specializations..."
                      value={searchTerms.specialization}
                      onChange={(e) => handleSearchChange("specialization", e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{ mb: 2 }}
                    />
                    <div className="row" style={{ maxHeight: 300, overflowY: "auto" }}>
                      {renderCheckboxes("specialization")}
                    </div>
                  </AccordionDetails>
                </Accordion>

                <Accordion 
                  defaultExpanded={!isMobile}
                  sx={{ mb: 2, borderRadius: '10px', border: '1px solid #E5E7EB', boxShadow: 'none', '&:before': { display: 'none' } }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <h6 className="mt-3">Fees Range (in Lakhs)</h6>
                  </AccordionSummary>
                  <AccordionDetails>
                    <div className="px-3">
                      <Slider
                        value={priceRange}
                        onChange={handlePriceChange}
                        valueLabelDisplay="auto"
                        min={minMaxRange[0]}
                        max={minMaxRange[1]}
                        step={0.5}
                        marks={[
                          { value: minMaxRange[0], label: formatPrice(minMaxRange[0]) },
                          { value: minMaxRange[1], label: formatPrice(minMaxRange[1]) }
                        ]}
                        sx={{
                          color: '#0B5FBA',
                          height: 8,
                          '& .MuiSlider-thumb': {
                            height: 24,
                            width: 24,
                            backgroundColor: '#fff',
                            border: '2px solid currentColor',
                          },
                          '& .MuiSlider-valueLabel': {
                            backgroundColor: '#0B5FBA',
                            borderRadius: '4px',
                            '&:before': {
                              display: 'none',
                            },
                          },
                        }}
                      />
                      <div className="d-flex justify-content-between mt-2">
                        <small>{formatPrice(priceRange[0])}</small>
                        <small>{formatPrice(priceRange[1])}</small>
                      </div>
                    </div>
                  </AccordionDetails>
                </Accordion>

                <Button
                  variant="contained"
                  color="error"
                  fullWidth
                  className="mt-3"
                  onClick={clearFilters}
                  sx={{
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                >
                  Clear All Filters
                </Button>
              </div>
            </div>

            <div className="col-md-9">
              <div className="d-flex align-items-center mb-4">
                <p style={{ fontWeight: '500', fontSize: '1.1rem', margin: 0, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                  {searchTerm 
                    ? `Found ${filteredColleges.length} colleges matching "${searchTerm}"`
                    : `Found ${filteredColleges.length} colleges`}

                  {getActiveFiltersCount() > 0 && (
                    <div className="active-filters mt-2">
                      <div className="d-flex flex-wrap align-items-center">
                        {filters.courses && (
                          <Chip
                            key={`course-${filters.courses}`}
                            label={filters.courses}
                            onDelete={() => removeFilter("courses", filters.courses)}
                            sx={{ backgroundColor: '#0B5FBA', color: '#fff' }}
                            size="small"
                            className="me-2 mb-2"
                          />
                        )}
                        {filters.levels.map(level => (
                          <Chip
                            key={`level-${level}`}
                            label={level}
                            onDelete={() => removeFilter("levels", level)}
                            sx={{ backgroundColor: '#0B5FBA', color: '#fff' }}
                            size="small"
                            className="me-2 mb-2"
                          />
                        ))}
                        {filters.locations.map(location => (
                          <Chip
                            key={`location-${location}`}
                            label={location}
                            onDelete={() => removeFilter("locations", location)}
                            sx={{ backgroundColor: '#0B5FBA', color: '#fff' }}
                            size="small"
                            className="me-2 mb-2"
                          />
                        ))}
                        {filters.specialization.map(spec => (
                          <Chip
                            key={`spec-${spec}`}
                            label={spec}
                            onDelete={() => removeFilter("specialization", spec)}
                            sx={{ backgroundColor: '#0B5FBA', color: '#fff' }}
                            size="small"
                            className="me-2 mb-2"
                          />
                        ))}
                        {(priceRange[0] !== minMaxRange[0] || priceRange[1] !== minMaxRange[1]) && (
                          <Chip
                            label={`Price: ${formatPrice(priceRange[0])} - ${formatPrice(priceRange[1])}`}
                            onDelete={() => setPriceRange([0, 40])}
                            sx={{ backgroundColor: '#0B5FBA', color: '#fff' }}
                            size="small"
                            className="me-2 mb-2"
                          />
                        )}
                        <Button
                          variant="text"
                          size="small"
                          onClick={clearFilters}
                          className="mb-2"
                        >
                          Clear All
                        </Button>
                      </div>
                    </div>
                  )}
                </p>
                {searchTerm && (
                  <Button 
                    variant="outlined" 
                    size="small" 
                    onClick={clearSearch}
                    sx={{ ml: 2 }}
                  >
                    Clear Search
                  </Button>
                )}
              </div>

              {loading ? (
                <div className="text-center py-5">
                  <CircularProgress />
                </div>
              ) : (
                <>
                  {filteredColleges.length === 0 ? (
                    <div className="text-center py-5">
                      <h5>No colleges found matching your criteria</h5>
                      <Button 
                        variant="contained" 
                        onClick={clearFilters}
                        className="mt-3"
                      >
                        Clear Filters
                      </Button>
                    </div>
                  ) : (
                    <>
                      {filteredColleges.slice(0, visibleColleges).map((college) => (
                        <CollegeCard 
                          key={college._id} 
                          college={college} 
                          onApplyClick={handleApplyNowClick}
                          onAddToCart={(courseName) => handleAddToCart(college, courseName)}
                          selectedCourse={filters.courses}
                        />
                      ))}

                      {filteredColleges.length > visibleColleges && (
                        <div className="row justify-content-center mt-4">
                          <div className="col-md-3 mb-5">
                            <Button
                              variant="contained"
                              fullWidth
                              onClick={loadMoreColleges}
                              sx={{
                                backgroundColor: '#0B5FBA',
                                borderRadius: '8px',
                                textTransform: 'none',
                                fontWeight: 600,
                                '&:hover': {
                                  backgroundColor: '#08488C'
                                }
                              }}
                            >
                              Load More Colleges
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {selectedCollege && (
          <ApplyNowModal
            open={isModalOpen}
            handleClose={() => setIsModalOpen(false)}
            collegeName={selectedCollege.name}
            collegeLocation={selectedCollege.location}
          />
        )}
      </div>

      <Footer />
    </>
  );
};

export default Collegespage;