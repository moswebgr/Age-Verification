defmodule AgeVerify.Discord.Commands do
  @moduledoc false

  def definitions do
    [
      %{
        name: "verify",
        description: "Start a privacy-preserving age verification session",
        options: [
          %{
            type: 4,
            name: "minimum_age",
            description: "Minimum age required (default: 18)",
            required: false,
            min_value: 1,
            max_value: 120
          }
        ]
      },
      %{
        name: "verify_status",
        description: "Check the result of an age verification session",
        options: [
          %{
            type: 3,
            name: "session_id",
            description: "Session ID returned by /verify",
            required: true
          }
        ]
      }
    ]
  end
end
