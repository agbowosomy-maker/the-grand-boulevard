import { useEffect, useState } from "react";

import { getHomepageData } from "../services/restaurantService";

import Hero from "../components/home/Hero";
import Introduction from "../components/home/Introduction";
import FeaturedDishes from "../components/home/FeaturedDishes";
import FoodCategories from "../components/home/FoodCategories";
import Services from "../components/home/Services";
import SeasonalSpecials from "../components/home/SeasonalSpecials";
import Gallery from "../components/home/Gallery";
import Testimonials from "../components/home/Testimonials";
import ReservationBanner from "../components/home/ReservationBanner";
import ContactSection from "../components/home/ContactSection";

import '../styles/global.css'
import '../styles/home.css'

function HomePage() {
    const [homepageData, setHomepageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadHomepage = async () => {
            try {
                const data = await getHomepageData();
                setHomepageData(data);
            } catch (err) {
                console.error(err);
                setError("We couldn't load some of our restaurant information.");
            } finally {
                setLoading(false);
            }
        };

        loadHomepage();
    }, []);

    if (loading) {
        return <main className="page-loading">Loading The Grand Boulevard...</main>;
    }

    return (
        <main>
            <Hero />
            <Introduction />

            {error && (
                <p className="homepage-error" role="status">
                    {error}
                </p>
            )}

            <FeaturedDishes dishes={[]} />
           <FoodCategories
    categories={homepageData?.categories || []}
/>
            <Services />

            <SeasonalSpecials
                specials={homepageData?.seasonal_specials || []}
            />

            <Gallery images={homepageData?.gallery || []} />

            <Testimonials
                testimonials={homepageData?.testimonials || []}
            />

            <ReservationBanner />

            <ContactSection
                restaurant={homepageData?.restaurant}
            />
        </main>
    );
}

export default HomePage;