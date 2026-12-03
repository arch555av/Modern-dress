"""Seed script populating database with realistic editorial fashion garments, outfits, and admin user."""

import asyncio
import uuid
from typing import List
from sqlalchemy import select

from app.config import settings
from app.database import async_session_factory, init_db
from app.models.garment import Garment, GarmentAttribute, GarmentCategory, GenderTarget
from app.models.outfit import Outfit, OutfitItem, OutfitLayer, OutfitPreset
from app.models.profile import UserProfile
from app.models.user import User
from app.utils.security import get_password_hash

# 30+ realistic editorial fashion garments
SEED_GARMENTS = [
    # --- TOPS ---
    {
        "sku": "MD-TOP-001",
        "title": "Aethel Silk Crepe de Chine Blouse",
        "description": "Fluid draped silk blouse with a concealed front placket, French cuffs, and a subtle mandarin collar. Cut for an effortless editorial drape.",
        "category": GarmentCategory.TOP,
        "subcategory": "Blouse",
        "colors": ["Chalk White", "Champagne"],
        "sizes": ["XS", "S", "M", "L"],
        "material": "100% Mulberry Silk Crepe",
        "pattern": "Solid",
        "price": 280.0,
        "silhouette": "Fluid Relaxed",
        "fit_type": "relaxed",
        "style_tags": ["minimalist", "editorial", "quiet luxury", "classic"],
        "occasion_tags": ["work", "dinner", "evening", "cocktail"],
        "season_tags": ["all-season", "spring", "fall"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("weave", "Crepe de Chine"),
            ("care", "Dry Clean Only"),
            ("origin", "Italy"),
        ]
    },
    {
        "sku": "MD-TOP-002",
        "title": "Kanso Structured Heavyweight Cotton Tee",
        "description": "Boxy minimalist t-shirt crafted from 280gsm organic long-staple combed cotton with ribbed crewneck collar.",
        "category": GarmentCategory.TOP,
        "subcategory": "T-Shirt",
        "colors": ["Obsidian Black", "Optic White", "Slate Grey"],
        "sizes": ["S", "M", "L", "XL"],
        "material": "100% GOTS Organic Cotton (280gsm)",
        "pattern": "Solid",
        "price": 95.0,
        "silhouette": "Boxy Oversized",
        "fit_type": "oversized",
        "style_tags": ["minimalist", "streetwear", "everyday staple", "monochrome"],
        "occasion_tags": ["casual", "travel", "weekend"],
        "season_tags": ["all-season", "summer", "spring"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("gsm", "280"),
            ("collar", "Ribbed Crewneck"),
        ]
    },
    {
        "sku": "MD-TOP-003",
        "title": "Soren Fine Merino Wool Turtleneck",
        "description": "Ultra-fine 18.5 micron Australian Merino knit with ribbed hem and cuffs. Ideal for sharp transitional layering.",
        "category": GarmentCategory.TOP,
        "subcategory": "Knitwear",
        "colors": ["Midnight Navy", "Charcoal Melange", "Camel"],
        "sizes": ["S", "M", "L", "XL"],
        "material": "100% Extra Fine Merino Wool",
        "pattern": "Solid",
        "price": 220.0,
        "silhouette": "Slim Tailored",
        "fit_type": "slim",
        "style_tags": ["classic", "minimalist", "smart casual", "quiet luxury"],
        "occasion_tags": ["office", "work", "dinner", "winter"],
        "season_tags": ["fall", "winter", "spring"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("gauge", "14-gauge"),
            ("yarn", "Biella Yarn, Italy"),
        ]
    },
    {
        "sku": "MD-TOP-004",
        "title": "Helios Crisp Poplin Oversized Shirt",
        "description": "Architectural button-down shirt woven from high-density Egyptian cotton poplin with elongated cuffs and mother-of-pearl buttons.",
        "category": GarmentCategory.TOP,
        "subcategory": "Button-Down",
        "colors": ["Sky Blue Stripe", "Pure White"],
        "sizes": ["XS", "S", "M", "L"],
        "material": "100% Egyptian Cotton Poplin",
        "pattern": "Striped",
        "price": 190.0,
        "silhouette": "Oversized Architectural",
        "fit_type": "oversized",
        "style_tags": ["contemporary", "minimalist", "editorial", "workwear"],
        "occasion_tags": ["office", "casual chic", "weekend brunch"],
        "season_tags": ["spring", "summer", "fall"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("buttons", "Australian Mother of Pearl"),
            ("collar", "Spread Collar"),
        ]
    },

    # --- BOTTOMS ---
    {
        "sku": "MD-BOT-001",
        "title": "Atelier High-Waisted Wide-Leg Wool Trousers",
        "description": "Impeccably tailored trousers with sharp front pleats, slant pockets, and a fluid drape engineered from Italian tropical wool.",
        "category": GarmentCategory.BOTTOM,
        "subcategory": "Trousers",
        "colors": ["Obsidian Black", "Camel", "Ecru"],
        "sizes": ["26", "28", "30", "32"],
        "material": "100% Virgin Tropical Wool",
        "pattern": "Solid",
        "price": 340.0,
        "silhouette": "Wide Leg High-Rise",
        "fit_type": "relaxed",
        "style_tags": ["tailored", "editorial", "power dressing", "quiet luxury"],
        "occasion_tags": ["office", "formal", "evening", "conference"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("rise", "High Rise (12.5 in)"),
            ("inseam", "33 in"),
        ]
    },
    {
        "sku": "MD-BOT-002",
        "title": "Kuro 14oz Japanese Selvedge Raw Denim",
        "description": "Shuttle-loomed in Kojima, Okayama from Zimbabwe cotton with pink selvedge ID, custom brass hardware, and a clean straight-leg cut.",
        "category": GarmentCategory.BOTTOM,
        "subcategory": "Denim",
        "colors": ["Indigo Raw", "Washed Charcoal"],
        "sizes": ["29", "30", "31", "32", "34"],
        "material": "100% Long-Staple Cotton Selvedge (14oz)",
        "pattern": "Raw",
        "price": 260.0,
        "silhouette": "Straight Leg Mid-Rise",
        "fit_type": "regular",
        "style_tags": ["heritage", "streetwear", "classic", "minimalist"],
        "occasion_tags": ["casual", "travel", "weekend"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("origin", "Okayama, Japan"),
            ("weight", "14oz"),
        ]
    },
    {
        "sku": "MD-BOT-003",
        "title": "Vea Pleated Midi Slip Skirt",
        "description": "Bias-cut silk satin midi skirt featuring an elasticated grosgrain waistband and effortless movement.",
        "category": GarmentCategory.BOTTOM,
        "subcategory": "Skirt",
        "colors": ["Champagne", "Espresso", "Sage Green"],
        "sizes": ["XS", "S", "M", "L"],
        "material": "92% Silk Satin, 8% Elastane",
        "pattern": "Solid",
        "price": 210.0,
        "silhouette": "Bias Cut Midi",
        "fit_type": "slim",
        "style_tags": ["romantic", "minimalist", "evening", "capsule"],
        "occasion_tags": ["date night", "dinner", "cocktail", "party"],
        "season_tags": ["spring", "summer", "fall"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("hem", "Rolled Baby Hem"),
            ("length", "Midi (82cm)"),
        ]
    },
    {
        "sku": "MD-BOT-004",
        "title": "Nomad Technical Linen Drawstring Trousers",
        "description": "Breathable washed Belgian linen trousers with a tailored taper and relaxed elastic drawstring waist.",
        "category": GarmentCategory.BOTTOM,
        "subcategory": "Trousers",
        "colors": ["Natural Sand", "Terracotta", "Olive"],
        "sizes": ["S", "M", "L", "XL"],
        "material": "100% Washed Belgian Linen",
        "pattern": "Solid",
        "price": 180.0,
        "silhouette": "Relaxed Tapered",
        "fit_type": "relaxed",
        "style_tags": ["resort", "relaxed", "minimalist", "summer staple"],
        "occasion_tags": ["travel", "vacation", "weekend"],
        "season_tags": ["spring", "summer"],
        "gender_target": GenderTarget.MEN,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("fiber", "Normandy Flax"),
            ("hardware", "Horn Cord Ends"),
        ]
    },

    # --- DRESSES ---
    {
        "sku": "MD-DRS-001",
        "title": "Astraea Sculptural Column Gown",
        "description": "Dramatic backless column dress tailored from double-faced silk crepe with a subtle rear slit and internal corsetry.",
        "category": GarmentCategory.DRESS,
        "subcategory": "Evening Gown",
        "colors": ["Obsidian Black", "Deep Bordeaux"],
        "sizes": ["2", "4", "6", "8", "10"],
        "material": "100% Silk Crepe Cady",
        "pattern": "Solid",
        "price": 680.0,
        "silhouette": "Sculptural Column",
        "fit_type": "slim",
        "style_tags": ["black tie", "glamour", "editorial", "avant-garde"],
        "occasion_tags": ["gala", "red carpet", "formal wedding", "evening"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("neckline", "High Boatneck"),
            ("back", "Deep Open V-Back"),
        ]
    },
    {
        "sku": "MD-DRS-002",
        "title": "Mallow Pleated Poplin Shirtdress",
        "description": "Modern tiered midi shirtdress with a detachable waist belt, dropped shoulders, and side slip pockets.",
        "category": GarmentCategory.DRESS,
        "subcategory": "Day Dress",
        "colors": ["Chalk White", "Olive Khaki"],
        "sizes": ["XS", "S", "M", "L"],
        "material": "100% Organic Crisp Cotton Poplin",
        "pattern": "Solid",
        "price": 290.0,
        "silhouette": "A-Line Midi",
        "fit_type": "regular",
        "style_tags": ["contemporary", "minimalist", "effortless", "classic"],
        "occasion_tags": ["work", "daytime", "weekend", "gallery"],
        "season_tags": ["spring", "summer"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("length", "Midi (115cm)"),
            ("belt", "Removable Self-Tie"),
        ]
    },
    {
        "sku": "MD-DRS-003",
        "title": "Riviera Silk Habotai Slip Dress",
        "description": "Barely-there 90s slip dress in lightweight silk habotai with adjustable micro-spaghetti straps and delicate cowl neck.",
        "category": GarmentCategory.DRESS,
        "subcategory": "Slip Dress",
        "colors": ["Champagne", "Emerald Green", "Obsidian Black"],
        "sizes": ["XS", "S", "M", "L"],
        "material": "100% Pure Silk Habotai",
        "pattern": "Solid",
        "price": 260.0,
        "silhouette": "Bias Cut Midi",
        "fit_type": "slim",
        "style_tags": ["90s minimalism", "sensual", "cocktail", "quiet luxury"],
        "occasion_tags": ["cocktail", "dinner", "summer party", "date night"],
        "season_tags": ["summer", "spring"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("straps", "Adjustable Silk Rouleau"),
            ("lining", "Self-lined Bustier"),
        ]
    },

    # --- OUTERWEAR ---
    {
        "sku": "MD-OUT-001",
        "title": "Kensington Double-Breasted Trench Coat",
        "description": "Weatherproof British gabardine coat with epaulettes, storm flap, horn buckles, and a structured tailored silhouette.",
        "category": GarmentCategory.OUTERWEAR,
        "subcategory": "Trench Coat",
        "colors": ["Honey Beige", "Midnight Navy"],
        "sizes": ["S", "M", "L", "XL"],
        "material": "100% Water-Repellent Cotton Gabardine",
        "pattern": "Solid",
        "price": 750.0,
        "silhouette": "Classic Tailored Belted",
        "fit_type": "regular",
        "style_tags": ["timeless", "heritage", "classic", "workwear"],
        "occasion_tags": ["work", "travel", "city everyday"],
        "season_tags": ["spring", "fall"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("waterproof", "DWR Finish"),
            ("lining", "Cupro Twill"),
        ]
    },
    {
        "sku": "MD-OUT-002",
        "title": "Palais Double-Faced Cashmere Wrap Coat",
        "description": "Sumptuous unlined double-faced cashmere overcoat stitched completely by hand. Features a shawl lapel and self-tie sash.",
        "category": GarmentCategory.OUTERWEAR,
        "subcategory": "Overcoat",
        "colors": ["Camel", "Charcoal Melange", "Oatmeal"],
        "sizes": ["S", "M", "L"],
        "material": "100% Inner Mongolian Cashmere",
        "pattern": "Solid",
        "price": 1250.0,
        "silhouette": "Wrap Robe Silhouette",
        "fit_type": "relaxed",
        "style_tags": ["quiet luxury", "editorial", "opulent", "minimalist"],
        "occasion_tags": ["evening", "winter travel", "executive"],
        "season_tags": ["fall", "winter"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("craft", "Hand-Finished Double Face"),
            ("length", "Maxi (128cm)"),
        ]
    },
    {
        "sku": "MD-OUT-003",
        "title": "Moderne Oversized Wool Blazer",
        "description": "Masculine tailoring softened for modern proportion. Broad structured shoulders, peaked lapels, and horn buttons.",
        "category": GarmentCategory.OUTERWEAR,
        "subcategory": "Blazer",
        "colors": ["Obsidian Black", "Houndstooth Check", "Ecru"],
        "sizes": ["36", "38", "40", "42"],
        "material": "100% British Wool Hopsack",
        "pattern": "Houndstooth",
        "price": 420.0,
        "silhouette": "Oversized Boxy",
        "fit_type": "oversized",
        "style_tags": ["power dressing", "contemporary", "scandi", "editorial"],
        "occasion_tags": ["office", "gallery opening", "cocktail"],
        "season_tags": ["all-season", "fall", "spring"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("canvas", "Half-Canvas Construction"),
            ("lining", "Bemberg Cupro"),
        ]
    },
    {
        "sku": "MD-OUT-004",
        "title": "Bespoke Italian Lambskin Moto Jacket",
        "description": "Buttery soft vegetable-tanned nappa leather jacket with asymmetric Excella zip and brushed nickel hardware.",
        "category": GarmentCategory.OUTERWEAR,
        "subcategory": "Leather Jacket",
        "colors": ["Obsidian Black", "Cognac Brown"],
        "sizes": ["S", "M", "L", "XL"],
        "material": "100% Italian Full-Grain Lambskin",
        "pattern": "Solid",
        "price": 890.0,
        "silhouette": "Cropped Moto",
        "fit_type": "slim",
        "style_tags": ["edgy", "rock and roll", "classic", "luxury staple"],
        "occasion_tags": ["night out", "casual", "concert", "weekend"],
        "season_tags": ["fall", "spring"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("tannery", "Tuscany, Italy"),
            ("zippers", "YKK Excella Brushed Nickel"),
        ]
    },

    # --- FOOTWEAR ---
    {
        "sku": "MD-SHO-001",
        "title": "Vittoria Minimalist Sculpted Mule",
        "description": "Chiseled square-toe mule crafted from glove-soft calfskin with a sculptural 65mm kitten block heel.",
        "category": GarmentCategory.FOOTWEAR,
        "subcategory": "Heels",
        "colors": ["Obsidian Black", "Ivory White", "Burgundy"],
        "sizes": ["36", "37", "38", "39", "40", "41"],
        "material": "100% Italian Calf Leather",
        "pattern": "Solid",
        "price": 380.0,
        "silhouette": "Square Toe Mule",
        "fit_type": "regular",
        "style_tags": ["sculptural", "minimalist", "editorial", "architectural"],
        "occasion_tags": ["dinner", "work", "cocktail", "gallery"],
        "season_tags": ["spring", "summer", "fall"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("heel_height", "65mm (2.5 in)"),
            ("sole", "Hand-finished Cuoio Leather"),
        ]
    },
    {
        "sku": "MD-SHO-002",
        "title": "St. James Goodyear Welted Chelsea Boots",
        "description": "Classic wholecut Chelsea boots built on an almond last with Goodyear-welted Dainite rubber soles and French calf uppers.",
        "category": GarmentCategory.FOOTWEAR,
        "subcategory": "Boots",
        "colors": ["Espresso Suede", "Obsidian Calf"],
        "sizes": ["40", "41", "42", "43", "44", "45"],
        "material": "Full-Grain French Calfskin",
        "pattern": "Solid",
        "price": 450.0,
        "silhouette": "Almond Toe Chelsea",
        "fit_type": "regular",
        "style_tags": ["heritage", "classic", "smart casual", "quiet luxury"],
        "occasion_tags": ["office", "casual", "travel", "winter"],
        "season_tags": ["fall", "winter", "spring"],
        "gender_target": GenderTarget.MEN,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("construction", "Goodyear Welted (360)"),
            ("sole", "British Dainite Studded"),
        ]
    },
    {
        "sku": "MD-SHO-003",
        "title": "Aero Minimalist Low-Top Leather Sneakers",
        "description": "Streamlined low-profile sneakers crafted from Italian box calf with Margom rubber cupsole and waxed cotton laces.",
        "category": GarmentCategory.FOOTWEAR,
        "subcategory": "Sneakers",
        "colors": ["Monochrome White", "Pebble Grey"],
        "sizes": ["37", "38", "39", "40", "41", "42", "43", "44"],
        "material": "Italian Box Calf Leather",
        "pattern": "Solid",
        "price": 240.0,
        "silhouette": "Low-Top Streamlined",
        "fit_type": "regular",
        "style_tags": ["minimalist", "scandi", "smart casual", "everyday staple"],
        "occasion_tags": ["casual", "travel", "commute", "weekend"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("sole", "Margom Rubber Cupsole, Italy"),
            ("lining", "Calfskin Leather"),
        ]
    },
    {
        "sku": "MD-SHO-004",
        "title": "Sienna Knee-High Nappa Riding Boots",
        "description": "Sleek pull-on knee boots in glove-soft nappa leather with an almond toe and sturdy 40mm stacked block heel.",
        "category": GarmentCategory.FOOTWEAR,
        "subcategory": "Boots",
        "colors": ["Dark Chocolate", "Black"],
        "sizes": ["36", "37", "38", "39", "40"],
        "material": "100% Nappa Leather",
        "pattern": "Solid",
        "price": 540.0,
        "silhouette": "Knee-High Pull-On",
        "fit_type": "regular",
        "style_tags": ["equestrian", "chic", "editorial", "timeless"],
        "occasion_tags": ["autumn city", "weekend", "work"],
        "season_tags": ["fall", "winter"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1579338559194-a162d19bf842?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("shaft_height", "42cm"),
            ("heel", "40mm Stacked Leather"),
        ]
    },

    # --- BAGS ---
    {
        "sku": "MD-BAG-001",
        "title": "Celeste Sculptural Structured Leather Tote",
        "description": "Architectural trapezoidal everyday tote in scratch-resistant palmellato leather with magnetic closure and padded laptop divider.",
        "category": GarmentCategory.BAG,
        "subcategory": "Tote Bag",
        "colors": ["Tan Leather", "Obsidian Black", "Olive"],
        "sizes": ["One Size"],
        "material": "Full-Grain Italian Palmellato Calfskin",
        "pattern": "Grained",
        "price": 560.0,
        "silhouette": "Structured Trapezoid",
        "fit_type": "regular",
        "style_tags": ["architectural", "work tote", "quiet luxury", "editorial"],
        "occasion_tags": ["office", "travel", "business meeting"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("capacity", "Fits 15-inch Laptop"),
            ("lining", "Alcantara Microfiber"),
        ]
    },
    {
        "sku": "MD-BAG-002",
        "title": "Lune Crescent Crossbody Shoulder Bag",
        "description": "Curved minimalist hobo bag with an adjustable wide strap and subtle foil-embossed logo.",
        "category": GarmentCategory.BAG,
        "subcategory": "Crossbody",
        "colors": ["Ivory", "Espresso", "Bordeaux"],
        "sizes": ["One Size"],
        "material": "Smooth Semi-Gloss Box Calfskin",
        "pattern": "Solid",
        "price": 380.0,
        "silhouette": "Crescent Curve",
        "fit_type": "regular",
        "style_tags": ["minimalist", "modern", "contemporary chic"],
        "occasion_tags": ["brunch", "casual", "dinner"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("hardware", "Pale Gold Brass"),
            ("strap", "Adjustable 45-60cm drop"),
        ]
    },
    {
        "sku": "MD-BAG-003",
        "title": "Atelier Nappa Leather Pouch Clutch",
        "description": "Cloud-soft gathered nappa leather frame clutch with concealed magnetic closure and detachable fine chain strap.",
        "category": GarmentCategory.BAG,
        "subcategory": "Clutch",
        "colors": ["Obsidian Black", "Metallic Champagne", "Burgundy"],
        "sizes": ["One Size"],
        "material": "100% Lambskin Nappa",
        "pattern": "Gathered",
        "price": 320.0,
        "silhouette": "Soft Volume Frame",
        "fit_type": "regular",
        "style_tags": ["evening", "glamour", "editorial", "sophisticated"],
        "occasion_tags": ["cocktail", "gala", "dinner", "party"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("chain", "Removable 24k Gold Dip Brass"),
            ("closure", "Concealed Magnetic Frame"),
        ]
    },

    # --- ACCESSORIES & JEWELRY ---
    {
        "sku": "MD-ACC-001",
        "title": "Solstice Silk Twill Carré Scarf",
        "description": "Hand-rolled 90cm square silk twill scarf screenprinted with an abstract celestial artwork in mineral pigments.",
        "category": GarmentCategory.ACCESSORY,
        "subcategory": "Scarf",
        "colors": ["Terracotta & Cobalt", "Monochrome Noir"],
        "sizes": ["90x90cm"],
        "material": "100% Silk Twill (18mm)",
        "pattern": "Abstract Artwork",
        "price": 180.0,
        "silhouette": "Square Carré",
        "fit_type": "regular",
        "style_tags": ["artistic", "editorial", "timeless", "french chic"],
        "occasion_tags": ["all-day", "travel", "office accent"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("edges", "Hand-Rolled French Hems"),
            ("print", "16-Screen Silk Screenprint"),
        ]
    },
    {
        "sku": "MD-ACC-002",
        "title": "Etruscan Heavy Leather Hip Belt",
        "description": "Vegetable-tanned bridle leather belt with an organic sculpted solid brass buckle cast by hand.",
        "category": GarmentCategory.ACCESSORY,
        "subcategory": "Belt",
        "colors": ["Cognac", "Black"],
        "sizes": ["75cm", "85cm", "95cm"],
        "material": "English Bridle Leather & Solid Brass",
        "pattern": "Solid",
        "price": 140.0,
        "silhouette": "Medium Width (35mm)",
        "fit_type": "regular",
        "style_tags": ["heritage", "sculptural", "understated"],
        "occasion_tags": ["casual", "styling accent"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("buckle", "Lost-Wax Cast Solid Brass"),
            ("width", "35mm"),
        ]
    },
    {
        "sku": "MD-JWL-001",
        "title": "Aurelia Molten Drop Earrings",
        "description": "Sculpted liquid-metal teardrop earrings in recycled sterling silver heavy-plated with 18k yellow gold vermeil.",
        "category": GarmentCategory.JEWELRY,
        "subcategory": "Earrings",
        "colors": ["18k Gold Vermeil", "Sterling Silver"],
        "sizes": ["One Size"],
        "material": "Recycled Sterling Silver, 18k Gold (3 Micron)",
        "pattern": "Molten Texture",
        "price": 195.0,
        "silhouette": "Drop Pendant",
        "fit_type": "regular",
        "style_tags": ["sculptural", "organic", "modernist", "editorial"],
        "occasion_tags": ["evening", "cocktail", "work statement"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.WOMEN,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("plating", "18k Gold Vermeil (3 microns)"),
            ("weight_pair", "12g (Hollow Cast Lightweight)"),
        ]
    },
    {
        "sku": "MD-JWL-002",
        "title": "Chrono Snake Chain Collar Necklace",
        "description": "Silky flat herringbone chain in solid 925 sterling silver finished with a bespoke foldover clasp.",
        "category": GarmentCategory.JEWELRY,
        "subcategory": "Necklace",
        "colors": ["Polished Silver", "18k Gold Finish"],
        "sizes": ["42cm"],
        "material": "Solid 925 Sterling Silver",
        "pattern": "Herringbone Flat",
        "price": 160.0,
        "silhouette": "Collar Choker",
        "fit_type": "regular",
        "style_tags": ["minimalist", "sleek", "90s luxury"],
        "occasion_tags": ["everyday", "evening layering"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("width", "5mm"),
            ("clasp", "Custom Engineered Box Clasp"),
        ]
    },

    # --- EYEWEAR ---
    {
        "sku": "MD-EYE-001",
        "title": "Arcadia Architectural Cat-Eye Sunglasses",
        "description": "Beveled Japanese acetate frames with flat dark smoke nylon lenses offering 100% UVA/UVB protection.",
        "category": GarmentCategory.EYEWEAR,
        "subcategory": "Sunglasses",
        "colors": ["Tokyo Tortoise", "Gloss Obsidian"],
        "sizes": ["One Size"],
        "material": "Mazzucchelli Bio-Acetate & Titanium",
        "pattern": "Tortoise",
        "price": 270.0,
        "silhouette": "Geometric Cat-Eye",
        "fit_type": "regular",
        "style_tags": ["editorial", "architectural", "glamour", "statement"],
        "occasion_tags": ["summer city", "vacation", "outdoor event"],
        "season_tags": ["all-season", "summer"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": True,
        "primary_image_url": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("hinges", "5-Barrel German Monoblock"),
            ("optics", "CR-39 Cat. 3 UV400"),
        ]
    },
    {
        "sku": "MD-EYE-002",
        "title": "Metron Ultra-Light Titanium Aviator",
        "description": "Minimalist beta-titanium wire aviators weighing only 14 grams with tinted green polarized mineral glass lenses.",
        "category": GarmentCategory.EYEWEAR,
        "subcategory": "Sunglasses",
        "colors": ["Brushed Matte Gold", "Pewter"],
        "sizes": ["One Size"],
        "material": "Japanese Beta-Titanium",
        "pattern": "Solid",
        "price": 310.0,
        "silhouette": "Square Aviator",
        "fit_type": "regular",
        "style_tags": ["sleek", "futuristic", "classic aviator"],
        "occasion_tags": ["driving", "travel", "everyday"],
        "season_tags": ["all-season"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("weight", "14 grams"),
            ("nosepads", "Pure Titanium Hypoallergenic"),
        ]
    },

    # --- HATS ---
    {
        "sku": "MD-HAT-001",
        "title": "Andalusia Wide-Brim Panama Straw Hat",
        "description": "Hand-woven Toquilla straw fedora finished in Montecristi, Ecuador with a tonal grosgrain ribbon band.",
        "category": GarmentCategory.HAT,
        "subcategory": "Fedora",
        "colors": ["Natural Ivory", "Black Straw"],
        "sizes": ["S (56cm)", "M (58cm)", "L (60cm)"],
        "material": "100% Ecuadorian Toquilla Straw",
        "pattern": "Fine Weave",
        "price": 230.0,
        "silhouette": "Wide Brim (8.5cm)",
        "fit_type": "regular",
        "style_tags": ["resort", "sunwear", "effortless", "charming"],
        "occasion_tags": ["beach", "vacation", "garden party"],
        "season_tags": ["spring", "summer"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1529958030586-3aae4ca485ff?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("origin", "Montecristi, Ecuador"),
            ("brim", "8.5cm Stiffened Brim"),
        ]
    },
    {
        "sku": "MD-HAT-002",
        "title": "Atelier Ribbed Cashmere Beanie",
        "description": "Thick 4-ply cashmere knit watch cap designed with a generous turn-up cuff for refined winter comfort.",
        "category": GarmentCategory.HAT,
        "subcategory": "Beanie",
        "colors": ["Charcoal Melange", "Camel", "Oatmeal"],
        "sizes": ["One Size"],
        "material": "100% Cashmere (4-ply)",
        "pattern": "Ribbed Knit",
        "price": 120.0,
        "silhouette": "Watch Cap",
        "fit_type": "regular",
        "style_tags": ["winter staple", "minimalist", "cozy luxury"],
        "occasion_tags": ["winter commute", "weekend", "ski resort"],
        "season_tags": ["fall", "winter"],
        "gender_target": GenderTarget.UNISEX,
        "is_available": True,
        "is_featured": False,
        "primary_image_url": "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80",
        "image_urls": ["https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80"],
        "tryon_compatible": True,
        "attributes": [
            ("ply", "4-ply Scottish Spun"),
            ("cuff", "Double Fold Turn-Up"),
        ]
    },
]


async def seed():
    """Execute catalog and admin account seeding."""
    print("Beginning Modern Dress 2.0 database seeding...")
    await init_db()

    async with async_session_factory() as session:
        # 1. Create or update Seed Admin User
        admin_stmt = select(User).where(User.email == settings.ADMIN_EMAIL)
        admin = (await session.execute(admin_stmt)).scalar_one_or_none()
        if not admin:
            admin = User(
                email=settings.ADMIN_EMAIL,
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
                full_name=settings.ADMIN_NAME,
                is_active=True,
                is_verified=True,
                is_admin=True,
            )
            session.add(admin)
            await session.flush()

            admin_profile = UserProfile(
                user_id=admin.id,
                bio="Modern Dress 2.0 Principal Studio Curator",
                gender="Unspecified",
                age_range="25-34",
                preferred_styles=["minimalist", "editorial", "quiet luxury"],
                preferred_occasions=["work", "evening", "cocktail"],
                preferred_colors=["Obsidian Black", "Chalk White", "Camel"],
                fit_preference="regular",
                onboarding_completed=True,
                privacy_consent=True,
            )
            session.add(admin_profile)
            print(f"Created Seed Admin User: {settings.ADMIN_EMAIL}")
        else:
            print(f"Admin user {settings.ADMIN_EMAIL} already exists.")

        # 2. Seed Garments
        created_garments = {}
        for g_data in SEED_GARMENTS:
            stmt = select(Garment).where(Garment.sku == g_data["sku"])
            existing = (await session.execute(stmt)).scalar_one_or_none()
            if not existing:
                attrs = g_data.pop("attributes", [])
                garment = Garment(**g_data)
                session.add(garment)
                await session.flush()

                for attr_name, attr_val in attrs:
                    attribute = GarmentAttribute(
                        garment_id=garment.id,
                        attribute_name=attr_name,
                        attribute_value=attr_val,
                    )
                    session.add(attribute)

                created_garments[garment.sku] = garment
                print(f"Inserted Garment: {garment.sku} - {garment.title}")
            else:
                created_garments[existing.sku] = existing

        # 3. Seed Preset Outfits for Admin
        outfits_to_seed = [
            {
                "name": "Parisian Boardroom Power Dressing",
                "occasion": "Executive Office",
                "preset": OutfitPreset.OFFICE,
                "notes": "Crisp white blouse paired with wide-leg tropical wool trousers, hopsack blazer, and square-toe leather mules.",
                "items": [
                    ("MD-TOP-001", OutfitLayer.TOP, 0),
                    ("MD-BOT-001", OutfitLayer.BOTTOM, 1),
                    ("MD-OUT-003", OutfitLayer.OUTERWEAR, 2),
                    ("MD-SHO-001", OutfitLayer.FOOTWEAR, 3),
                    ("MD-BAG-001", OutfitLayer.BAG, 4),
                    ("MD-JWL-001", OutfitLayer.JEWELRY, 5),
                ]
            },
            {
                "name": "Midnight Gala Column Look",
                "occasion": "Black Tie Gala",
                "preset": OutfitPreset.FORMAL,
                "notes": "Backless sculptural column gown accented with molten drop earrings and nappa clutch.",
                "items": [
                    ("MD-DRS-001", OutfitLayer.TOP, 0),
                    ("MD-SHO-001", OutfitLayer.FOOTWEAR, 1),
                    ("MD-BAG-003", OutfitLayer.BAG, 2),
                    ("MD-JWL-001", OutfitLayer.JEWELRY, 3),
                ]
            },
            {
                "name": "Minimalist Weekend Capsule",
                "occasion": "Gallery & Weekend",
                "preset": OutfitPreset.EVERYDAY,
                "notes": "Heavyweight organic cotton tee, Japanese raw selvedge denim, low-profile leather sneakers, and titanium aviators.",
                "items": [
                    ("MD-TOP-002", OutfitLayer.TOP, 0),
                    ("MD-BOT-002", OutfitLayer.BOTTOM, 1),
                    ("MD-SHO-003", OutfitLayer.FOOTWEAR, 2),
                    ("MD-EYE-002", OutfitLayer.EYEWEAR, 3),
                ]
            }
        ]

        for o_data in outfits_to_seed:
            chk_stmt = select(Outfit).where(Outfit.user_id == admin.id, Outfit.name == o_data["name"])
            existing_outfit = (await session.execute(chk_stmt)).scalar_one_or_none()
            if not existing_outfit:
                outfit = Outfit(
                    user_id=admin.id,
                    name=o_data["name"],
                    occasion=o_data["occasion"],
                    preset=o_data["preset"],
                    notes=o_data["notes"],
                    is_favorite=True,
                )
                session.add(outfit)
                await session.flush()

                for sku, layer, order in o_data["items"]:
                    if sku in created_garments:
                        item = OutfitItem(
                            outfit_id=outfit.id,
                            garment_id=created_garments[sku].id,
                            layer=layer,
                            position_order=order,
                            is_locked=False,
                        )
                        session.add(item)
                print(f"Created Preset Look: '{o_data['name']}'")

        await session.commit()
        print("Seeding completed successfully! 30+ garments and presets ready.")


if __name__ == "__main__":
    asyncio.run(seed())
