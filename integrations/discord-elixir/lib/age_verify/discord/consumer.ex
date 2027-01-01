defmodule AgeVerify.Discord.Consumer do
  @behaviour Nostrum.Consumer

  alias AgeVerify.Client
  alias Nostrum.Api.ApplicationCommand
  alias Nostrum.Api.Interaction
  alias Nostrum.Struct.Interaction, as: DiscordInteraction

  require Logger

  @impl true
  def handle_event({:READY, _ready, _ws_state}) do
    commands = AgeVerify.Discord.Commands.definitions()
    guild_id = Application.get_env(:age_verify_discord, :guild_id)

    result =
      case guild_id do
        id when is_binary(id) and id != "" ->
          ApplicationCommand.bulk_overwrite_guild_commands(id, commands)

        _ ->
          ApplicationCommand.bulk_overwrite_global_commands(commands)
      end

    case result do
      {:ok, _} -> Logger.info("AgeVerify Discord slash commands registered")
      {:error, reason} -> Logger.error("Could not register Discord commands: #{inspect(reason)}")
    end

    :ok
  end

  @impl true
  def handle_event({:INTERACTION_CREATE, %DiscordInteraction{data: %{name: "verify"}} = interaction, _ws_state}) do
    defer(interaction)

    minimum_age = option(interaction, "minimum_age") || 18

    response =
      case Client.create_session(minimum_age) do
        {:ok, %{"authorization_url" => url, "session_id" => session_id, "expires_at" => expires_at}} ->
          """
          **Age Verification session created**

          [Continue to secure verification](#{url})

          Session ID: `#{session_id}`
          Expires at: #{expires_at}

          Use `/verify_status session_id:#{session_id}` to check the server-side result.
          This link does not mean verification has succeeded.
          """

        {:error, reason} ->
          Logger.warning("AgeVerify session creation failed: #{inspect(reason)}")
          "I could not start an age verification session. Please try again later."
      end

    edit(interaction, response)
    :ok
  end

  @impl true
  def handle_event({:INTERACTION_CREATE, %DiscordInteraction{data: %{name: "verify_status"}} = interaction, _ws_state}) do
    defer(interaction)
    session_id = option(interaction, "session_id")

    response =
      case Client.get_result(session_id || "") do
        {:ok, %{"status" => "verified", "age_threshold_met" => true, "minimum_age" => age}} ->
          "Age verification completed. The required threshold (#{age}+) was met."

        {:ok, %{"status" => "verified", "age_threshold_met" => false, "minimum_age" => age}} ->
          "Verification completed, but the required threshold (#{age}+) was not met."

        {:pending, %{"status" => "pending"}} ->
          "Your verification is still pending. Please finish the secure verification flow and check again."

        {:pending, %{"status" => status}} when status in ["denied", "expired", "failed"] ->
          "This verification session is #{status}. Start a new one with `/verify`."

        {:error, reason} ->
          Logger.warning("AgeVerify status lookup failed: #{inspect(reason)}")
          "I could not retrieve the verification result. Check the session ID and try again."
      end

    edit(interaction, response)
    :ok
  end

  @impl true
  def handle_event(_event), do: :ok

  defp defer(interaction) do
    Interaction.create_response(interaction, %{type: 5, data: %{flags: 64}})
  end

  defp edit(interaction, content) do
    Interaction.edit_response(interaction.application_id, interaction.token, %{content: content, allowed_mentions: %{parse: []}})
  end

  defp option(%DiscordInteraction{data: %{options: options}}, name) do
    case Enum.find(options || [], &(&1.name == name)) do
      %{value: value} -> value
      _ -> nil
    end
  end
end
