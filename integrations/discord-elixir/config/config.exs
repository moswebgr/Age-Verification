import Config

config :nostrum,
  gateway_intents: [:guilds]

config :age_verify_discord,
  api_base_url: System.get_env("AGEVERIFY_API_BASE_URL", "http://localhost:8080"),
  app_id: System.get_env("AGEVERIFY_APP_ID"),
  api_key: System.get_env("AGEVERIFY_API_KEY"),
  guild_id: System.get_env("DISCORD_GUILD_ID")
