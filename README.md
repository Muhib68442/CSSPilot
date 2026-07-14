# CSSPilot
- Your CSS. Your Rules.

> A powerful Chrome Extension that lets you inject custom CSS and JavaScript into any website with multi-site management, multiple file support, live updates, and a developer-friendly workflow.

---

## Overview

CSS Overrider is a Chrome Extension designed for developers, designers, testers, and power users who want complete control over the appearance and behavior of websites.

Instead of editing browser DevTools every time you revisit a website, CSS Overrider allows you to permanently save custom CSS and JavaScript for individual websites and automatically apply them whenever you visit.

The extension is built with scalability in mind, allowing multiple websites, multiple CSS files, multiple JavaScript files, and future advanced features like an Element Picker, Selector Generator, Cloud Sync, and Community Presets.

---

# Features

## Multi-Site Support

* Separate configurations for every website
* Automatic site detection
* Manual website profiles
* Wildcard domain support
* Localhost support
* IP address support

Examples

* youtube.com
* github.com
* localhost
* 127.0.0.1
* *.google.com

---

## CSS Manager

Manage unlimited CSS files for every website.

Features

* Create CSS files
* Edit CSS
* Rename CSS
* Delete CSS
* Duplicate CSS
* Enable or Disable files
* Live CSS Injection
* Priority ordering
* Search CSS files
* Notes for every file

Example

Website

youtube.com

Files

* Hide Shorts
* AMOLED Theme
* Rounded Player
* Bigger Comments

---

## JavaScript Manager

Manage custom JavaScript for every website.

Features

* Create scripts
* Edit scripts
* Rename scripts
* Delete scripts
* Duplicate scripts
* Enable or Disable scripts
* Live execution
* Execution priority
* Script notes

Example

Website

youtube.com

Scripts

* Auto Theater Mode
* Auto Skip Intro
* Remove Popups

---

## Live Injection

No page reload required.

Changes are injected instantly while editing.

Supports

* CSS
* JavaScript

---

## Website Profiles

Each website has its own independent workspace.

Every profile stores

* CSS files
* JavaScript files
* Settings
* Notes
* Status
* Metadata

---

## Search

Quickly search

* Websites
* CSS files
* JavaScript files

---

## Import & Export

Export

* Complete backup
* Single website
* CSS only
* JavaScript only

Import

* JSON backup
* Individual profiles
* Selected files

---

## Quick Toggle

Instantly enable or disable

* Entire Extension
* Website
* CSS
* JavaScript
* Individual Files

---

## Statistics

Dashboard includes

* Total Websites
* Total CSS Files
* Total JavaScript Files
* Active Files
* Disabled Files

---

## Modern UI

Designed with simplicity and productivity in mind.

Features

* Responsive Layout
* Dark Theme
* Light Theme
* Search
* Clean Navigation
* Fast Workflow

---

# Planned Features

## Element Picker

Visually select any element on a webpage.

Workflow

1. Click Pick Element
2. Hover over an element
3. Highlight appears
4. Click the element
5. CSS Selector is generated automatically
6. Write CSS
7. Save

---

## Smart Selector Generator

Automatically generates the most reliable selector.

Priority

* ID
* Data Attributes
* Stable Classes
* Attributes
* nth-child (fallback)

---

## Folder Support

Organize files into folders.

Example

Appearance

* Dark Theme
* Rounded Buttons

Layout

* Sidebar
* Header

Hide

* Ads
* Shorts
* Popups

---

## CSS Presets

Ready-to-use snippets.

Examples

YouTube

* Hide Shorts
* Hide Comments
* Dark Theme

GitHub

* Wide Layout
* Bigger Fonts

Facebook

* Hide Sponsored Posts
* Hide Stories

---

## JavaScript Presets

Ready-made automation scripts.

Examples

* Auto Click
* Auto Scroll
* Auto Expand
* Auto Skip

---

## Favorites

Mark frequently used files as favorites.

---

## Notes

Add documentation for every file.

Useful for

* Project references
* Team collaboration
* Future maintenance

---

## Backup System

Automatic backups.

Restore everything with one click.

---

## Cloud Sync

Synchronize settings across multiple devices.

---

## Community Library

Browse and install community-created CSS and JavaScript packs.

---

## AI Assistant

Generate CSS using natural language.

Example

"Hide YouTube Shorts"

↓

CSS generated automatically.

---

## Keyboard Shortcuts

Quick actions without opening the popup.

Examples

* Toggle Extension
* Toggle CSS
* Toggle JavaScript
* Open Current Site

---

## DevTools Integration

Open directly from Chrome DevTools.

---

## Roadmap

### Version 1

* Basic CSS Injection
* Single CSS File
* Single JavaScript File
* Single Website

### Version 2

* Multi-Site Support
* Multiple CSS Files
* Multiple JavaScript Files
* Live Injection
* Import & Export
* Search
* Website Profiles
* Improved Storage Architecture

### Version 2.1

* Element Picker
* Smart Selector Generator
* File Notes
* Favorites
* Folder Support

### Version 2.5

* Presets
* Statistics Dashboard
* Backup System
* Theme Support

### Version 3

* Cloud Sync
* Community Library
* AI CSS Generator
* DevTools Integration
* Keyboard Shortcuts

---

# Project Structure

css-overrider/
│
├── assets/
├── popup/
├── options/
├── background/
├── content/
├── modules/
│   ├── site-manager/
│   ├── css-manager/
│   ├── js-manager/
│   ├── storage-manager/
│   ├── injection-engine/
│   ├── import-export/
│   ├── picker/
│   └── utilities/
│
├── manifest.json
└── README.md

---

# Tech Stack

* HTML5
* CSS3
* JavaScript (ES6+)
* Chrome Extension Manifest V3
* Chrome Storage API
* Chrome Scripting API
* Chrome Tabs API

---

# Goals

* Make website customization simple.
* Replace repetitive DevTools edits.
* Keep every website organized.
* Build a scalable extension architecture.
* Provide a professional developer experience.

---

# License

This project is licensed under the MIT License.
