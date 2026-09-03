import argparse
import sys

def main():
    parser = argparse.ArgumentParser(description="A simple Python CLI tool.")
    parser.add_argument('--name', type=str, default='World', help='Who to greet')
    
    args = parser.parse_args()
    
    print(f"Hello, {args.name}! The Python script is running successfully.")

if __name__ == "__main__":
    main()
