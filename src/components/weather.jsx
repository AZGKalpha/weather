import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./weather.css";
import search_icon from "../assets/search.png";
import clear_icon from "../assets/clear.png";
import humidity_icon from "../assets/humidity.png";
import wind_icon from "../assets/wind.png";
import cloud from "../assets/cloud.png";
import drizzle from "../assets/drizzle.png";
import rain from "../assets/rain.png";
import snow from "../assets/snow.png";

const WEATHER_ICONS = {
    "01d": clear_icon,
    "01n": clear_icon,
    "02d": cloud,
    "02n": cloud,
    "03d": cloud,
    "03n": cloud,
    "04d": drizzle,
    "04n": drizzle,
    "09d": rain,
    "09n": rain,
    "10d": rain,
    "10n": rain,
    "13d": snow,
    "13n": snow,
};

const API_KEY = import.meta.env.VITE_APP_ID;

const Weather = () => {
    const inputRef = useRef();
    const [weatherData, setWeatherData] = useState(null);
    const [error, setError] = useState("");

    const fetchWeather = async (city) => {
        if (!city.trim()) {
            setError("Введите название города");
            return;
        }

        try {
            setError("");
            const response = await axios.get(
                `https://api.openweathermap.org/data/2.5/weather`,
                {
                    params: {
                        q: city,
                        units: "metric",
                        appid: API_KEY,
                        lang: "ru",
                    },
                }
            );

            const data = response.data;
            const icon = WEATHER_ICONS[data.weather[0].icon] || clear_icon;

            setWeatherData({
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                temperature: Math.round(data.main.temp), // точнее
                location: data.name,
                icon,
            });
        } catch (err) {
            if (err.response?.status === 404) {
                setError("Город не найден");
            } else if (err.code === "ERR_NETWORK") {
                setError("Нет подключения к интернету");
            } else {
                setError("Произошла ошибка при загрузке данных");
            }
            setWeatherData(null);
        }
    };

    useEffect(() => {
        fetchWeather("Ekaterinburg");
    }, []);

    const handleSearch = () => {
        fetchWeather(inputRef.current?.value || "");
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    return (
        <div className="weather">
            <div className="search-bar">
                <input ref={inputRef} type="search" placeholder="Введите город" onKeyDown={handleKeyDown} />
                <img src={search_icon} alt="Поиск" onClick={handleSearch} className="search-icon" />
            </div>

            {error && <p className="error-message">{error}</p>}

            {weatherData ? (
                <>
                    <img src={weatherData.icon} alt="Погода" className="weather-icon" />
                    <p className="temperature">{weatherData.temperature}°C</p>
                    <p className="location">{weatherData.location}</p>

                    <div className="weather-data">
                        <div className="col">
                            <img src={humidity_icon} alt="Влажность" />
                            <div>
                                <p>{weatherData.humidity}%</p>
                                <span>Влажность</span>
                            </div>
                        </div>
                        <div className="col">
                            <img src={wind_icon} alt="Ветер" />
                            <div>
                                <p>{weatherData.windSpeed} м/с</p>
                                <span>Скорость ветра</span>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                !error && <p className="loading">Загрузка...</p>
            )}
        </div>
    );
};

export default Weather;