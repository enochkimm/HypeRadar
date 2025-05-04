def load_player_map():
    player_by_sport = {
        "NBA": [
            "LeBron James", "Stephen Curry", "Kevin Durant", "Giannis Antetokounmpo", "Luka Doncic",
            "Jayson Tatum", "Joel Embiid", "Anthony Davis", "Kawhi Leonard", "Jimmy Butler"
        ],
        "NFL": [
            "Patrick Mahomes", "Jalen Hurts", "Josh Allen", "Justin Jefferson", "Joe Burrow",
            "Travis Kelce", "Lamar Jackson", "Tyreek Hill", "Aaron Rodgers", "Christian McCaffrey"
        ],
        "Soccer": [
            "Lionel Messi", "Kylian Mbappe", "Cristiano Ronaldo", "Jude Bellingham", "Erling Haaland",
            "Neymar", "Vinicius Jr", "Mohamed Salah", "Kevin De Bruyne", "Robert Lewandowski"
        ],
        "MLB": [
            "Shohei Ohtani", "Aaron Judge", "Mike Trout", "Mookie Betts", "Ronald Acuña Jr.",
            "Freddie Freeman", "Juan Soto", "Jose Altuve", "Bryce Harper", "Vladimir Guerrero Jr.",
            "Jacob deGrom"
        ],
        "NHL": [
            "Connor McDavid", "Sidney Crosby", "Auston Matthews", "Nathan MacKinnon", "Alex Ovechkin",
            "Leon Draisaitl", "David Pastrnak", "Cale Makar", "Igor Shesterkin", "Jack Hughes"
        ],
        "UFC": [
            "Conor McGregor", "Israel Adesanya", "Jon Jones", "Sean O'Malley", "Khabib Nurmagomedov",
            "Alexander Volkanovski", "Islam Makhachev", "Leon Edwards", "Aljamain Sterling", "Jiri Prochazka"
        ],
        "Tennis": [
            "Novak Djokovic", "Carlos Alcaraz", "Rafael Nadal", "Jannik Sinner", "Daniil Medvedev",
            "Alexander Zverev", "Stefanos Tsitsipas", "Nick Kyrgios", "Taylor Fritz", "Casper Ruud"
        ],
        "F1": [
            "Max Verstappen", "Lewis Hamilton", "Charles Leclerc", "Carlos Sainz", "George Russell",
            "Fernando Alonso", "Lando Norris", "Sergio Perez", "Oscar Piastri", "Esteban Ocon"
        ],
        "Boxing": [
            "Canelo Alvarez", "Tyson Fury", "Oleksandr Usyk", "Gervonta Davis", "Deontay Wilder",
            "Terence Crawford", "Naoya Inoue", "Vasiliy Lomachenko", "Jake Paul", "Ryan Garcia"
        ],
        "Cricket": [
            "Virat Kohli", "Rohit Sharma", "Joe Root", "Steve Smith", "Babar Azam",
            "Ben Stokes", "Kane Williamson", "Shaheen Afridi", "Rashid Khan", "MS Dhoni"
        ],
        "Esports": [
            "Faker", "s1mple", "ZywOo", "TenZ", "scump",
            "KennyS", "Bugha", "Nadeshot", "Shroud", "Snax"
        ],
        "Golf": [
            "Tiger Woods", "Rory McIlroy", "Scottie Scheffler", "Jon Rahm", "Brooks Koepka",
            "Jordan Spieth", "Phil Mickelson", "Collin Morikawa", "Dustin Johnson", "Xander Schauffele"
        ],
        "Volleyball": [
            "Wilfredo León", "Earvin N'Gapeth", "Max Holt", "Micah Christenson", "Yoandy Leal",
            "Bruno Rezende", "Matthew Anderson", "Ivan Zaytsev", "Lucarelli", "Wallace de Souza"
        ],
        "Lacrosse": [
            "Tom Schreiber", "Lyle Thompson", "Blaze Riorden", "Matt Rambo", "Dhane Smith",
            "Zed Williams", "Grant Ament", "Mark Cockerton", "Kieran McArdle", "Paul Rabil"
        ],
        "Waterpolo": [
            "Filip Filipović", "Tony Azevedo", "Andrija Prlainović", "Josip Pavić", "Maggie Steffens",
            "Ashleigh Johnson", "Denes Varga", "Branislav Mitrović", "Marton Vamos", "Rita Keszthelyi"
        ]
    }

    player_map = {
        player: sport
        for sport, players in player_by_sport.items()
        for player in players
    }

    return player_map
