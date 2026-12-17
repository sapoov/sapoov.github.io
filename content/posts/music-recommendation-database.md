---
title: Music Recommendation Database
date: 2026-12-16T10:00:00-06:00
description: Database design and implementation for a music streaming and audio features analysis platform.
tags:
  - featured
  - project
aliases:
  - /blog/music-recommendation-database/
---

> Database design and implementation for a music streaming and audio features analysis platform.

github: [Music Recommendation Database](https://github.com/sapoov/music-recommendation-database)

{{< sidenote 1 >}}Maharshi Pandya. (n.d.). 🎹 Spotify Tracks Dataset [Data set]. Kaggle. [https://doi.org/10.34740/KAGGLE/DSV/4372070](https://doi.org/10.34740/KAGGLE/DSV/4372070){{< /sidenote >}}

In this project, we use a dataset of Spotify tracks ranging over 114 genres to build a normalized [SQLite](https://www.sqlite.org/) database. The database supports music recommendation queries over audio features (danceability, energy, valence, tempo, etc.) and simulated listening history.

### Extract

We read the Spotify Tracks CSV into pandas and dropped the unnamed index column left over from the export. The resulting table contained 114,000 rows and 20 columns.

### Transform

We dropped rows missing an artist, album name, or track name, then removed duplicate track–genre pairs. That left 113,549 pairs across 89,740 distinct Spotify track IDs. Because a track can belong to multiple genres, we kept every distinct genre assignment in the `track_genre` table. For the `track` table, we sorted rows by popularity and kept the highest-popularity row for each track ID. This also preserved tracks with the same title when Spotify assigned them different IDs, as can happen on compilation albums.

We split the semicolon-separated artist credits, trimmed whitespace from each name, and recorded the original credit order in `track_artist`. We assigned IDs to distinct artist, album, and genre names and stored audio measurements in a separate `track_features` table keyed by track ID. We converted the explicit-content flag to 0 or 1 and flagged tracks as instrumental when their instrumentalness score exceeded 0.5.

### Load

We created a fresh SQLite database, loaded the artist, album, and genre tables first, then inserted the tracks, audio features, and relationship rows. We checked that every foreign key pointed to an existing record and counted the rows in each table after the load.

Once the catalog was in SQLite, we generated 1,000 simulated users and 79,743 plays for testing listening-history queries. The simulation gave each user a few preferred genres, weighted track selection by popularity, and recorded how much of each track they played. We checked foreign keys again after inserting the plays. We also used SQL to label each track's mood as happy, calm, intense, or sad based on whether its valence and energy scores reached 0.5.

The following is the entity relation diagram of the final database:

{{< themed-image light="assets/posts/music-database/erdiagram-light.svg" dark="assets/posts/music-database/erdiagram-dark.svg" alt="Music database ER diagram showing tracks linked to albums, audio features, artists through track_artist, genres through track_genre, and users through play." >}}

### Use Cases

- **Catalog search.** Search by artist name to find credited tracks and their associated albums, including collaborations and compilation appearances.
- **Playlist discovery.** Filter tracks to a tempo range such as 120–130 BPM, or rank tracks by danceability after applying a minimum energy threshold.
- **Catalog and listening analysis.** Compare average valence across genres, identify artists whose tracks span several genres, and retrieve a user's most recent plays. In the dataset, salsa had the highest average valence at approximately 0.81.
- **Track recommendations.** The SQL prototype ranks tracks the user has yet to play by how closely they match a profile built from recent plays. The profile gives more weight to recent activity and uses danceability, energy, valence, and popularity. A separate Python prototype uses cosine similarity on standardized track features to find similar songs.

The Q14 example below uses generated listening history for simulated user 1. The SQL query gives more weight to recent plays and ranks tracks the user has yet to play by their similarity to that listening profile. A score closer to 1 indicates a closer match on danceability, energy, valence, and popularity.

{{< table-figure caption="Q14. The ten highest-scoring track recommendations for simulated user 1." >}}
| Track | Similarity score |
| --- | ---: |
| Zezé Da Recaída - Ao Vivo | 0.9926 |
| Don’t Tell Me | 0.9907 |
| Ramblin' Man | 0.9898 |
| RudeBoy - Remix | 0.9898 |
| Golden (feat. Blondfire) | 0.9882 |
| Silencio - En Vivo | 0.9877 |
| Aunque No Quiero | 0.9863 |
| 特倫斯夢遊仙境 | 0.9863 |
| Tu Mera Hogaya Hai | 0.9861 |
| Color Me In | 0.9854 |
{{< /table-figure >}}

### Findings and Limitations

**Genre membership affects how play counts should be interpreted.** A play contributes to every genre assigned to its track. The resulting counts measure plays associated with each genre, so their sum can exceed the total number of listening events. To report genre shares that sum to 100%, we could split each play equally across the track's genres. A play of a track tagged with two genres would contribute half a play to each.

**Track identity matters when matching recommendations to the catalog.** The SQL catalog distinguishes releases by Spotify track ID. The Python prototype deduplicates by title and matches recommendations back to SQLite by title and artist name, which can collapse different recordings or return multiple releases. We could build the feature matrix from one row per Spotify track ID, retain the ID alongside each feature vector, and use it to join recommendations back to SQLite.

**The recommendation results reflect the simulation's assumptions.** The generated histories favor popular tracks within each simulated user's assigned genres. They let us exercise the ranking logic and inspect the results. With real listening histories, we could build each user's profile from earlier plays and hold out later plays for evaluation. We could then compare how often the personalized rankings and a popularity-based baseline place those held-out tracks in the top ten.

### Future Work

We could combine the two recommendation prototypes into a single workflow. For listeners with little or no play history, the system could use a track they choose as the starting point for recommendations. As their listening history grows, it could incorporate recency and test whether giving more weight to completed plays improves the rankings.

We could also extend the ETL pipeline to update the catalog in place. Using Spotify track IDs to update existing entries and insert new ones would let us add releases and refresh audio features while preserving the listening history attached to each track.
