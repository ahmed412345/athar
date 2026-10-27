"use client";

import { useMemo, useState } from "react";
import {
    ArrowRight,
    Compass,
    MapPin,
    Search,
    UserRound,
    X,
    Landmark,
} from "lucide-react";
import { trips, type Trip } from "@/lib/trips";

const navItems = [
    "Home",
    "Museums & Artifacts",
    "Digital Map",
    "AI Assistant",
    "Museum Education",
    "Trips",
];

function Brand() {
    return (
        <a
            href="#top"
            className="brand"
            aria-label="Egypt Museums and Heritage home"
        >
            <span className="brand-mark">
                ◢<i>△</i>◣
            </span>
            <span>
                <b>EGYPT</b>
                <small>MUSEUMS &amp; HERITAGE</small>
            </span>
        </a>
    );
}

function TripCard({ trip }: { trip: Trip }) {
    return (
        <article className="trip-card">
            <a
                href={`/trips/${trip.id}`}
                className="trip-image"
                style={{ backgroundImage: `url(${trip.image})` }}
                aria-label={`View ${trip.title}`}
            >
                <span className="duration">
                    <Landmark size={13} /> {trip.duration}
                </span>
            </a>
            <div className="trip-content">
                <a href={`/trips/${trip.id}`}>
                    <h3>{trip.title}</h3>
                </a>
                <p className="location">
                    <MapPin size={14} /> {trip.location}
                </p>
                <p className="description">{trip.description}</p>
                <div className="trip-meta">
                    <span>
                        <Landmark size={15} /> {trip.category}
                    </span>
                    <a
                        className="round-arrow"
                        href={`/trips/${trip.id}`}
                        aria-label={`View ${trip.title}`}
                    >
                        <ArrowRight size={17} />
                    </a>
                </div>
            </div>
        </article>
    );
}

export function TripsPage() {
    const [query, setQuery] = useState("");
    const [submitted, setSubmitted] = useState("");
    const filteredTrips = useMemo(() => {
        const normalized = submitted.trim().toLowerCase();
        if (!normalized) return trips;
        return trips.filter((trip) =>
            [
                trip.title,
                trip.location,
                trip.category,
                trip.description,
                ...trip.keywords,
            ]
                .join(" ")
                .toLowerCase()
                .includes(normalized),
        );
    }, [submitted]);

    const clearSearch = () => {
        setQuery("");
        setSubmitted("");
    };

    return (
        <main id="top" className="museum-page">
            <section className="hero" aria-labelledby="hero-title">
                <div className="hero-art" />
                <div className="hero-lines" />
                <div className="content-wrap hero-content">
                    <h1 id="hero-title" className="">
                        Explore Egypt
                        <br />
                        <em>One Journey at a Time</em>
                    </h1>
                    <p className="hero-copy">
                        Discover curated trips that take you through
                        Egypt&apos;s most iconic museums and heritage sites.
                        Whether you have a day or a weekend, find the perfect
                        journey for you.
                    </p>
                </div>
            </section>

            <div className="content-wrap search-wrap">
                <form
                    className="search-bar"
                    onSubmit={(event) => {
                        event.preventDefault();
                        setSubmitted(query);
                    }}
                >
                    <Search size={21} aria-hidden="true" />
                    <label className="sr-only" htmlFor="trip-search">
                        Search trips
                    </label>
                    <input
                        id="trip-search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search for a trip, museum, or destination..."
                    />
                    <button type="submit" aria-label="Submit search">
                        <ArrowRight size={21} />
                    </button>
                </form>
            </div>

            <section
                className="content-wrap trips-section"
                aria-labelledby="featured-title"
            >
                <div className="section-heading">
                    <h2 id="featured-title">Featured Trips</h2>
                    <span />
                    <button onClick={clearSearch}>
                        View All Trips <ArrowRight size={16} />
                    </button>
                </div>
                {submitted && (
                    <div className="search-status">
                        <span>Showing results for “{submitted}”</span>
                        <button onClick={clearSearch}>
                            <X size={14} /> Clear search
                        </button>
                    </div>
                )}
                {filteredTrips.length ? (
                    <div className="trip-grid">
                        {filteredTrips.map((trip) => (
                            <TripCard key={trip.id} trip={trip} />
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Search size={28} />
                        <p>No trips found. Try another destination.</p>
                        <button onClick={clearSearch}>View all trips</button>
                    </div>
                )}
            </section>

            <section className="content-wrap ai-banner">
                <div className="compass">
                    <Compass size={34} />
                </div>
                <div>
                    <h2>Not sure where to go?</h2>
                    <p>
                        Let our AI assistant suggest the perfect trip for you
                        <br className="desktop-only" /> based on your interests
                        and time.
                    </p>
                    <a href="#ai-assistant" className="outline-button">
                        Get a Personalized Trip <ArrowRight size={15} />
                    </a>
                </div>
                <div className="banner-art" />
            </section>

            <footer className="site-footer">
                <div className="content-wrap footer-inner">
                    <Brand />
                    <div className="footer-links">
                        <a href="#about">About Us</a>
                        <a href="#contact">Contact</a>
                        <a href="#faq">FAQ</a>
                        <a href="#privacy">Privacy Policy</a>
                    </div>
                    <div className="socials">
                        <a href="#facebook" aria-label="Facebook">
                            f
                        </a>
                        <a href="#instagram" aria-label="Instagram">
                            ◎
                        </a>
                        <a href="#youtube" aria-label="Youtube">
                            ▶
                        </a>
                        <a href="#x" aria-label="X">
                            <X size={16} />
                        </a>
                    </div>
                </div>
            </footer>
        </main>
    );
}
