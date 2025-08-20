from flask import Flask, request, jsonify
import pickle
import pandas as pd

app = Flask(__name__)

# Load pre-trained model, OneHotEncoder, and StandardScaler
with open('model.pkl', 'rb') as f:
    model = pickle.load(f)

with open('onehot_encoder.pkl', 'rb') as f:
    onehot_encoder = pickle.load(f)

with open('standard_scaler.pkl', 'rb') as f:
    scaler = pickle.load(f)

# Define feature columns
num_features = ['Farm_Area', 'Fertilizer_Used', 'Pesticide_Used', 'Yield', 'Water_Usage']
onehot_columns = ['Crop_Type', 'Irrigation_Type', 'Soil_Type', 'Season']

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Extract form data (works for form submission from HTML)
        input_data = {
            'Crop_Type': request.form['Crop_Type'],
            'Farm_Area': float(request.form['Farm_Area']),
            'Irrigation_Type': request.form['Irrigation_Type'],
            'Fertilizer_Used': float(request.form['Fertilizer_Used']),
            'Pesticide_Used': float(request.form['Pesticide_Used']),
            'Yield': float(request.form['Yield']),
            'Soil_Type': request.form['Soil_Type'],
            'Season': request.form['Season'],
            'Water_Usage': float(request.form['Water_Usage'])
        }

        # Convert to DataFrame
        df = pd.DataFrame([input_data])

        # Separate numerical and categorical features
        df_num = df[num_features]
        df_cat = df[onehot_columns]

        # One-hot encode categorical features
        encoded_cat = onehot_encoder.transform(df_cat).toarray()
        encoded_cat_df = pd.DataFrame(
            encoded_cat,
            columns=onehot_encoder.get_feature_names_out(onehot_columns)
        )

        # Scale numerical features
        scaled_num = scaler.transform(df_num)
        scaled_num_df = pd.DataFrame(scaled_num, columns=num_features)

        # Concatenate all features into one DataFrame
        preprocessed_df = pd.concat([scaled_num_df, encoded_cat_df], axis=1)

        # Make prediction
        prediction = model.predict(preprocessed_df)[0]
        prediction = float(prediction)

        # Return JSON response
        return jsonify({'prediction': prediction})

    except Exception as e:
        # Log the error and send back informative response
        print("Error during prediction:", str(e))
        return jsonify({'error': str(e), 'prediction': None}), 400

if __name__ == '__main__':
    app.run(port=5000)
