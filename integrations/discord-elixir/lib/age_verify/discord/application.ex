defmodule AgeVerify.Discord.Application do
  use Application

  @impl true
  def start(_type, _args) do
    bot_options = %{
      name: AgeVerifyDiscordBot,
      consumer: AgeVerify.Discord.Consumer,
      intents: [:guilds],
      wrapped_token: fn -> System.fetch_env!("DISCORD_BOT_TOKEN") end
    }

    children = [{Nostrum.Bot, bot_options}]
    Supervisor.start_link(children, strategy: :one_for_one, name: AgeVerify.Discord.Supervisor)
  end
end
