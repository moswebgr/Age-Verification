defmodule AgeVerify.Client do
  @moduledoc """
  Server-side client for the Age Verification partner API.

  The partner API key must only be configured on the bot host. Never expose it
  in Discord messages, command options, or client-side code.
  """

  def create_session(minimum_age \\ 18, purpose \\ "discord-community-access") do
    with {:ok, config} <- configuration() do
      body = %{
        minimum_age: minimum_age,
        purpose: purpose,
        jurisdiction: "EU"
      }

      case Req.post(endpoint(config, "/v1/partner/sessions"),
             json: body,
             headers: headers(config),
             receive_timeout: 10_000
           ) do
        {:ok, %Req.Response{status: 201, body: response}} ->
          {:ok, response}

        {:ok, %Req.Response{status: status, body: response}} ->
          {:error, {:api_error, status, response}}

        {:error, reason} ->
          {:error, {:request_failed, reason}}
      end
    end
  end

  def get_result(session_id) when is_binary(session_id) do
    with {:ok, config} <- configuration(),
         true <- valid_session_id?(session_id) do
      url = endpoint(config, "/v1/partner/sessions/#{URI.encode(session_id)}/result")

      case Req.get(url, headers: headers(config), receive_timeout: 10_000) do
        {:ok, %Req.Response{status: 200, body: response}} ->
          {:ok, response}

        {:ok, %Req.Response{status: 409, body: response}} ->
          {:pending, response}

        {:ok, %Req.Response{status: status, body: response}} ->
          {:error, {:api_error, status, response}}

        {:error, reason} ->
          {:error, {:request_failed, reason}}
      end
    else
      false -> {:error, :invalid_session_id}
      error -> error
    end
  end

  defp configuration do
    config = Application.get_all_env(:age_verify_discord)
    api_base_url = Keyword.get(config, :api_base_url)
    app_id = Keyword.get(config, :app_id)
    api_key = Keyword.get(config, :api_key)

    if is_binary(api_base_url) and is_binary(app_id) and app_id != "" and
         is_binary(api_key) and api_key != "" do
      {:ok, %{base_url: String.trim_trailing(api_base_url, "/"), app_id: app_id, api_key: api_key}}
    else
      {:error, :missing_ageverify_configuration}
    end
  end

  defp headers(config) do
    [
      {"x-ageverify-app", config.app_id},
      {"authorization", "Bearer #{config.api_key}"},
      {"accept", "application/json"}
    ]
  end

  defp endpoint(config, path), do: config.base_url <> path

  defp valid_session_id?(session_id) do
    byte_size(session_id) in 32..128 and Regex.match?(~r/^[A-Za-z0-9_-]+$/, session_id)
  end
end
