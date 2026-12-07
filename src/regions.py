"""Region names and one representative point (regional center city) per region."""

# Raw DOH/HDX labels -> standard names (same style as the Kaggle 2016-2020 regional file).
# The raw file tags Eastern Visayas as "REGION VII-EASTERN VISAYAS"; it is Region VIII.
RAW_TO_REGION = {
    "NATIONAL CAPITAL REGION": "NCR",
    "CAR": "CAR",
    "Region I-ILOCOS REGION": "Region I",
    "Region II-CAGAYAN VALLEY": "Region II",
    "REGION III-CENTRAL LUZON": "Region III",
    "REGION IV-A-CALABARZON": "Region IV-A",
    "REGION IVB-MIMAROPA": "Region IV-B",
    "REGION V-BICOL REGION": "Region V",
    "REGION VI-WESTERN VISAYAS": "Region VI",
    "REGION VII-CENTRAL VISAYAS": "Region VII",
    "REGION VII-EASTERN VISAYAS": "Region VIII",
    "REGION IX-ZAMBOANGA PENINSULA": "Region IX",
    "REGION X-NORTHERN MINDANAO": "Region X",
    "REGION XI-DAVAO REGION": "Region XI",
    "REGION XII-SOCCSKSARGEN": "Region XII",
    "CARAGA": "Region XIII",
    "BARMM": "BARMM",
}

# shortcut: one point (regional center) per region, not an area average; upgrade to several
# population-weighted points per region if weather-case correlations look weak.
REGION_POINTS = {  # region: (city, lat, lon)
    "NCR": ("Manila", 14.5995, 120.9842),
    "CAR": ("Baguio", 16.4023, 120.5960),
    # Not San Fernando LU: it shares a NASA POWER grid cell (0.5 x 0.625 deg) with Baguio (CAR).
    "Region I": ("Dagupan", 16.0433, 120.3333),
    "Region II": ("Tuguegarao", 17.6132, 121.7270),
    "Region III": ("San Fernando, Pampanga", 15.0286, 120.6898),
    "Region IV-A": ("Calamba", 14.2117, 121.1653),
    "Region IV-B": ("Calapan", 13.4115, 121.1803),
    "Region V": ("Legazpi", 13.1391, 123.7438),
    "Region VI": ("Iloilo City", 10.7202, 122.5621),
    "Region VII": ("Cebu City", 10.3157, 123.8854),
    "Region VIII": ("Tacloban", 11.2433, 125.0040),
    "Region IX": ("Pagadian", 7.8257, 123.4370),
    "Region X": ("Cagayan de Oro", 8.4542, 124.6319),
    "Region XI": ("Davao City", 7.1907, 125.4553),
    "Region XII": ("Koronadal", 6.5031, 124.8469),
    "Region XIII": ("Butuan", 8.9475, 125.5406),
    "BARMM": ("Cotabato City", 7.2236, 124.2464),
}

# PSGC region codes used in data/raw/boundaries/ph_regions.json (map outlines).
# That file also has the Negros Island Region (1800000000, created 2024); the dashboard
# splits it back into Region VI (Negros Occidental) and Region VII (Negros Oriental, Siquijor).
REGION_PSGC = {
    "Region I": 100000000, "Region II": 200000000, "Region III": 300000000,
    "Region IV-A": 400000000, "Region V": 500000000, "Region VI": 600000000,
    "Region VII": 700000000, "Region VIII": 800000000, "Region IX": 900000000,
    "Region X": 1000000000, "Region XI": 1100000000, "Region XII": 1200000000,
    "NCR": 1300000000, "CAR": 1400000000, "Region XIII": 1600000000,
    "Region IV-B": 1700000000, "BARMM": 1900000000,
}

assert set(RAW_TO_REGION.values()) == set(REGION_POINTS) == set(REGION_PSGC), "region lists out of sync"
