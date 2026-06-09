import json
import sys
from pathlib import Path
from colorthief import ColorThief
import webcolors


SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def rgb_to_hex(rgb):
    return "#{:02x}{:02x}{:02x}".format(*rgb)


def closest_color_name(rgb):
    try:
        return webcolors.rgb_to_name(rgb)
    except ValueError:
        pass

    min_distance = float("inf")
    closest_name = "unknown"

    for name in webcolors.names("css3"):
        hex_value = webcolors.name_to_hex(name)
        r, g, b = webcolors.hex_to_rgb(hex_value)

        distance = (
            (rgb[0] - r) ** 2 +
            (rgb[1] - g) ** 2 +
            (rgb[2] - b) ** 2
        )

        if distance < min_distance:
            min_distance = distance
            closest_name = name

    return closest_name


def extract_color_combination(image_path, color_count=5):
    color_thief = ColorThief(str(image_path))

    dominant_color = color_thief.get_color(quality=1)
    palette = color_thief.get_palette(color_count=color_count, quality=1)

    colors = []

    for i, rgb in enumerate(palette):
        colors.append({
            "id": i + 1,
            "name": closest_color_name(rgb),
            "hex": rgb_to_hex(rgb),
            "rgb": {
                "r": rgb[0],
                "g": rgb[1],
                "b": rgb[2]
            }
        })

    return {
        "file": image_path.name,
        "dominant_color": {
            "name": closest_color_name(dominant_color),
            "hex": rgb_to_hex(dominant_color),
            "rgb": {
                "r": dominant_color[0],
                "g": dominant_color[1],
                "b": dominant_color[2]
            }
        },
        "color_combination": colors
    }


def get_image_files(folder):
    return [
        file for file in folder.iterdir()
        if file.is_file() and file.suffix.lower() in SUPPORTED_EXTENSIONS
    ]


def extract_from_folder(input_folder, output_file, color_count):
    input_folder = Path(input_folder)

    if not input_folder.exists():
        print(f"❌ Folder not found:\n{input_folder}")
        return

    if not input_folder.is_dir():
        print(f"❌ This is not a folder:\n{input_folder}")
        return

    image_files = get_image_files(input_folder)

    if not image_files:
        print("❌ No image files found.")
        print("Supported formats: jpg, jpeg, png, webp")
        return

    all_results = {}

    print(f"\n📁 Folder: {input_folder}")
    print(f"🖼️ Images found: {len(image_files)}")
    print(f"🎨 Colors per image: {color_count}\n")

    for image_file in image_files:
        try:
            print(f"Processing: {image_file.name}")

            result = extract_color_combination(image_file, color_count)
            all_results[image_file.stem] = result

        except Exception as e:
            print(f"⚠️ Skipped {image_file.name}")
            print(f"Reason: {e}")

    output_path = Path(output_file)

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(all_results, f, indent=4, ensure_ascii=False)

    print("\n✅ Done!")
    print(f"JSON saved here:\n{output_path.resolve()}")


def ask_user_input():
    print("=== Image Color Extractor ===\n")

    folder_path = input("Enter image folder path: ").strip().strip('"').strip("'")

    color_count_input = input("How many colors per image? Default is 5: ").strip()

    if color_count_input == "":
        color_count = 5
    else:
        try:
            color_count = int(color_count_input)
        except ValueError:
            print("Invalid color count. Using default: 5")
            color_count = 5

    output_file = input("Output JSON filename? Default is color_combinations.json: ").strip()

    if output_file == "":
        output_file = "color_combinations.json"

    if not output_file.lower().endswith(".json"):
        output_file += ".json"

    return folder_path, output_file, color_count


def main():
    args = sys.argv[1:]

    if len(args) == 0:
        folder_path, output_file, color_count = ask_user_input()

    else:
        folder_path = args[0]

        if len(args) >= 2:
            try:
                color_count = int(args[1])
            except ValueError:
                print("❌ Invalid color count.")
                print("Example:")
                print('python color_extractor.py "D:\\All Projects\\Frame For WorldCup\\frames" 5')
                return
        else:
            color_count = 5

        if len(args) >= 3:
            output_file = args[2]
        else:
            output_file = "color_combinations.json"

    extract_from_folder(folder_path, output_file, color_count)


if __name__ == "__main__":
    main()