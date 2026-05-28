const axios = require('axios');
const db = require('../config/db');

// Helper to calculate most used language
const getMostUsedLanguage = (repos) => {
    const languages = {};
    repos.forEach(repo => {
        if (repo.language) {
            languages[repo.language] = (languages[repo.language] || 0) + 1;
        }
    });
    
    if (Object.keys(languages).length === 0) return 'None';
    
    return Object.keys(languages).reduce((a, b) => languages[a] > languages[b] ? a : b);
};

// Analyze and Save Profile
exports.analyzeProfile = async (req, res) => {
    const { username } = req.params;

    try {
        // Headers for GitHub API request
        const headers = {
            'User-Agent': 'GitHub-Profile-Analyzer'
        };
        if (process.env.GITHUB_TOKEN) {
            headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
        }

        // Fetch user basic profile
        const profileResponse = await axios.get(`https://api.github.com/users/${username}`, { headers });
        const profileData = profileResponse.data;

        // Fetch user repositories to analyze stars and languages
        const reposResponse = await axios.get(`https://api.github.com/users/${username}/repos?per_page=100`, { headers });
        const reposData = reposResponse.data;

        // Calculate Insights
        let totalStars = 0;
        reposData.forEach(repo => {
            totalStars += repo.stargazers_count;
        });
        const mostUsedLanguage = getMostUsedLanguage(reposData);

        // Prepare data for DB
        const dbData = {
            username: profileData.login,
            name: profileData.name || null,
            bio: profileData.bio || null,
            public_repos: profileData.public_repos,
            followers: profileData.followers,
            following: profileData.following,
            avatar_url: profileData.avatar_url,
            total_stars: totalStars,
            most_used_language: mostUsedLanguage
        };

        // Insert or Update DB
        const sql = `
            INSERT INTO github_profiles 
            (username, name, bio, public_repos, followers, following, avatar_url, total_stars, most_used_language) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
            name = VALUES(name), 
            bio = VALUES(bio), 
            public_repos = VALUES(public_repos), 
            followers = VALUES(followers), 
            following = VALUES(following), 
            avatar_url = VALUES(avatar_url), 
            total_stars = VALUES(total_stars), 
            most_used_language = VALUES(most_used_language)
        `;
        
        const values = [
            dbData.username, dbData.name, dbData.bio, dbData.public_repos, 
            dbData.followers, dbData.following, dbData.avatar_url, 
            dbData.total_stars, dbData.most_used_language
        ];

        await db.query(sql, values);

        res.status(200).json({
            message: 'Profile analyzed and saved successfully.',
            data: dbData
        });

    } catch (error) {
        if (error.response && error.response.status === 404) {
            return res.status(404).json({ error: 'GitHub user not found.' });
        }
        console.error('Error analyzing profile:', error);
        res.status(500).json({ error: 'Internal server error while analyzing profile.' });
    }
};

// Get All Analyzed Profiles
exports.getAllProfiles = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM github_profiles ORDER BY created_at DESC');
        res.status(200).json({
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching profiles:', error);
        res.status(500).json({ error: 'Internal server error while fetching profiles.' });
    }
};

// Get a Specific Profile by Username
exports.getProfileByUsername = async (req, res) => {
    const { username } = req.params;
    try {
        const [rows] = await db.query('SELECT * FROM github_profiles WHERE username = ?', [username]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Profile not found in database. Analyze it first.' });
        }

        res.status(200).json({
            data: rows[0]
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ error: 'Internal server error while fetching profile.' });
    }
};
